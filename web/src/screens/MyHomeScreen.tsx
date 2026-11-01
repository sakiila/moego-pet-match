import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { socialApi } from '../api/social';
import type { CollectionView, MyPet, PlayerView } from '../api/types';
import { AlbumCard } from '../components/AlbumCard/AlbumCard';
import { BrandHeader } from '../components/BrandHeader/BrandHeader';
import { EntryRow } from '../components/EntryRow/EntryRow';
import { HomeFooter } from '../components/HomeFooter/HomeFooter';
import { HomeProfileCard } from '../components/HomeProfileCard/HomeProfileCard';
import { InteractionList, type InteractionItem } from '../components/InteractionList/InteractionList';
import { MyPetsRow } from '../components/MyPetsRow/MyPetsRow';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { avatarUrl, silhouetteUrl, stickerUrl } from '../game/pets';
import { usePawNotices } from '../game/usePawNotices';
import { homeUnreadChanged } from '../game/useHomeUnread';
import { usePetDetail } from '../game/usePetDetail';
import { usePlayerLikes } from '../game/usePlayerLikes';
import { useI18n } from '../i18n';
import type { SocialNotice } from '../social/model';
import { socialDate } from '../social/dates';
import { PetDetailOverlay } from './PetDetailOverlay';
import { PlayerProfileOverlay } from './PlayerProfileOverlay';
import styles from './Screen.module.css';

const ALBUM_PREVIEW = 5;

/** 卡册预览：先放已收集（最近的在前），不足再补未收集的剪影。 */
function albumPreview(view: CollectionView) {
  const collected = view.pets.filter((p) => p.collected).sort((a, b) => (b.collectedAt ?? '').localeCompare(a.collectedAt ?? ''));
  const rest = view.pets.filter((p) => !p.collected);
  return [...collected, ...rest].slice(0, ALBUM_PREVIEW).map((p) => ({
    petId: p.petId, collected: p.collected, src: p.collected ? stickerUrl(p.petId, 128) : silhouetteUrl(p.petId, 128),
  }));
}

/** 社交为主改版的「我家」：以人为中心，没有宠物也有互动、卡册与动态。 */
export function MyHomeScreen({ player, socialEnabled, version, repositoryUrl, copyright, onUpload, onAlbum, onMyPosts, onOpenPost, onOpenShop, onTitles, onClockOut, clockOutError, onInfo }: {
  player: PlayerView;
  /** 动态墙开放时才读取动态消息并显示「我的动态」。 */
  socialEnabled: boolean;
  version: string;
  repositoryUrl: string;
  copyright: { holder: string; author: string };
  onUpload: () => void;
  onAlbum: () => void;
  onMyPosts: () => void;
  onOpenPost: (postId: string) => void;
  onOpenShop: () => void;
  onTitles: () => void;
  onClockOut: () => void;
  clockOutError?: string;
  onInfo: (removal: boolean) => void;
}) {
  const { t, locale } = useI18n();
  const likes = usePlayerLikes(player.userId, player.userId);
  const paws = usePawNotices(player.userId);
  const detail = usePetDetail(player.userId);
  const [pawPetId, setPawPetId] = useState<string | null>(null);
  const [profile, setProfile] = useState(false);
  const [pets, setPets] = useState<MyPet[] | null | 'failed'>(null);
  const [album, setAlbum] = useState<CollectionView | null | 'failed'>(null);
  const [titles, setTitles] = useState<{ unlocked: number; total: number } | null>(null);
  const [notices, setNotices] = useState<SocialNotice[] | null | 'failed'>(socialEnabled ? null : []);

  const loadPets = useCallback(() => {
    setPets(null);
    api.getMyPets(player.userId).then(setPets, () => setPets('failed'));
  }, [player.userId]);
  const loadAlbum = useCallback(() => {
    setAlbum(null);
    api.getCollection(player.userId).then(setAlbum, () => setAlbum('failed'));
    api.getAchievements(player.userId).then(
      (view) => setTitles({ unlocked: view.achievements.filter((a) => a.unlockedAt).length, total: view.achievements.length }),
      () => setTitles(null),
    );
  }, [player.userId]);
  const loadNotices = useCallback(() => {
    if (!socialEnabled) return;
    setNotices(null);
    socialApi.notices().then((page) => setNotices(page.notices), () => setNotices('failed'));
  }, [socialEnabled]);
  useEffect(() => { loadPets(); loadAlbum(); loadNotices(); }, [loadPets, loadAlbum, loadNotices]);

  const openPaws = (petId: string, name: string) => { setPawPetId(petId); void detail.show(petId, name); };
  const sticker = (petId: string) => stickerUrl(petId, 128);
  // 爪印按宠物汇总（未读），动态消息逐条；未读在前，各自保持接口顺序。
  const pawItems: (InteractionItem & { open: () => void })[] = [
    ...paws.messages.map((n) => ({
      id: `paw-message:${n.petId}`, unread: true, stickerSrc: sticker(n.petId), open: () => openPaws(n.petId, n.petName),
      text: n.count === 1 ? t('paw_book.message_notice_one', { pet: n.petName }) : t('paw_book.message_notice', { pet: n.petName, count: n.count }),
    })),
    ...paws.replies.map((n) => ({
      id: `paw-reply:${n.petId}`, unread: true, stickerSrc: sticker(n.petId), open: () => openPaws(n.petId, n.petName),
      text: t('paw_book.reply_notice', { pet: n.petName }),
    })),
  ];
  const noticeItems = (Array.isArray(notices) ? notices : []).map((n) => ({
    id: `notice:${n.id}`, unread: !n.read,
    // 与消息页一致：点开即确认这条已读；确认失败不拦截跳转，下次回访仍显示未读。
    open: () => { if (!n.read) void socialApi.read(n.id).then(homeUnreadChanged, () => undefined); onOpenPost(n.postId); },
    person: { userId: n.actor.id, name: n.actor.name, avatarSrc: n.actor.avatarSrc },
    time: socialDate(n.createdAt, locale, t('social.today'), t('social.yesterday')),
    text: n.kind === 'comment' && n.excerpt ? t('home.comment_excerpt', { name: n.actor.name, excerpt: n.excerpt }) : t(`social.notice_${n.kind}`, { name: n.actor.name }),
  }));
  const items = [...pawItems, ...noticeItems.filter((n) => n.unread), ...noticeItems.filter((n) => !n.unread)].slice(0, 5);
  const newPaws = (petId: string) => paws.messages.find((m) => m.petId === petId)?.count ?? 0;
  const ready = album && album !== 'failed' ? album : null;

  return (
    <main className={styles.screen}>
      <BrandHeader heading={t('home.title')} />
      {clockOutError && <StatusMessage tone="error" text={clockOutError} actionLabel={t('action.retry')} onAction={onClockOut} />}
      <HomeProfileCard name={player.name} userId={player.userId} avatarSrc={avatarUrl(player.userId)} equippedTitle={player.equippedTitle}
        likes={likes} onProfile={() => setProfile(true)} onTitles={onTitles} />
      <MyPetsRow loading={pets === null} failed={pets === 'failed'} onRetry={loadPets} onAdd={onUpload}
        onOpen={(petId) => { const pet = Array.isArray(pets) ? pets.find((p) => p.petId === petId) : undefined; if (pet) openPaws(pet.petId, pet.name); }}
        pets={(Array.isArray(pets) ? pets : []).map((p) => ({ petId: p.petId, name: p.name, stickerSrc: stickerUrl(p.petId, 512), newPaws: newPaws(p.petId) }))} />
      <InteractionList items={items} loading={notices === null} failed={notices === 'failed'} onRetry={loadNotices}
        onOpen={(id) => items.find((i) => i.id === id)?.open()} />
      <AlbumCard loading={album === null} failed={album === 'failed'} onRetry={loadAlbum} onOpen={onAlbum} onTitles={onTitles}
        collected={ready?.collected ?? 0} total={ready?.total ?? 0} stickers={ready ? albumPreview(ready) : []} titles={titles} />
      {socialEnabled && <EntryRow icon="paw-print" label={t('home.my_posts')} onClick={onMyPosts} />}
      <HomeFooter version={version} repositoryUrl={repositoryUrl} copyright={copyright}
        links={[
          { label: t('home.footer_info'), onClick: () => onInfo(false), testId: 'link-info' },
          { label: t('home.footer_removal'), onClick: () => onInfo(true), testId: 'link-removal' },
        ]} />
      <PetDetailOverlay pet={detail.open} playerId={player.userId} community openPaws={pawPetId === detail.open?.petId}
        onClose={() => { setPawPetId(null); detail.close(); }} onRetry={detail.show} onOpenShop={onOpenShop} onRemovalSubmitted={loadPets} />
      {profile && <PlayerProfileOverlay player={player} viewerId={player.userId} mode="normal"
        onOpenShop={() => { setProfile(false); onOpenShop(); }} onClose={() => { setProfile(false); void likes.refresh(); }} />}
    </main>
  );
}
