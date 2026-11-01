import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { socialApi } from '../api/social';
import type { CommunityPet, PetDetail } from '../api/types';
import type { CommunityNav } from '../components/social/SocialWall';
import { PetProfileHeader } from '../components/PetProfileHeader/PetProfileHeader';
import { PawBookPreview } from '../components/PawBookPreview/PawBookPreview';
import { PostThumbGrid, type PostThumb } from '../components/PostThumbGrid/PostThumbGrid';
import { PetCardTeaser } from '../components/PetCardTeaser/PetCardTeaser';
import { PawBook } from '../components/PawBook/PawBook';
import { StatusMessage } from '../components/StatusMessage/StatusMessage';
import { avatarUrl, stickerUrl } from '../game/pets';
import { usePawBook } from '../game/usePawBook';
import { usePetDetail } from '../game/usePetDetail';
import { useI18n } from '../i18n';
import type { SocialPerson } from '../social/model';
import { PetDetailOverlay } from './PetDetailOverlay';

/** 社交为主改版的宠物主页：资料、爪印簿、TA 的动态与图鉴卡入口。 */
export function CommunityPetPage({ petId, pet, playerId, focus, nav, onOwner, onPlay }: {
  petId: string;
  /** 社区名录里的这只宠物；名录未读到时为 undefined，资料以详情接口为准。 */
  pet?: CommunityPet;
  playerId: string;
  focus?: 'paws';
  nav: CommunityNav;
  onOwner: (person: SocialPerson) => void;
  onPlay: () => void;
}) {
  const { t } = useI18n();
  const [detail, setDetail] = useState<PetDetail | null | 'failed'>(null);
  const [posts, setPosts] = useState<PostThumb[] | null | 'failed'>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const paws = usePawBook(petId, playerId, true);
  const card = usePetDetail(playerId);
  const pawsRef = useRef<HTMLDivElement>(null);
  const loadDetail = useCallback(() => {
    setDetail(null);
    api.getPetDetail(petId, playerId).then(setDetail, () => setDetail('failed'));
  }, [petId, playerId]);
  const loadPosts = useCallback(() => {
    setPosts(null);
    socialApi.petPosts(petId).then(
      (page) => setPosts(page.posts.map((p) => ({ id: p.id, photoSrc: p.photos[0]?.src ?? null, text: p.body }))),
      () => setPosts('failed'),
    );
  }, [petId]);
  useEffect(() => { loadDetail(); loadPosts(); }, [loadDetail, loadPosts]);
  useEffect(() => {
    if (focus === 'paws' && paws.state.view) pawsRef.current?.scrollIntoView({ block: 'center' });
  }, [focus, !!paws.state.view]);
  const ready = detail && detail !== 'failed' ? detail : null;
  const name = pet?.name ?? ready?.name ?? '';
  const owner = ready?.owner ?? pet?.owner ?? null;
  return (
    <>
      <PetProfileHeader name={name} stickerSrc={stickerUrl(petId, 512)} species={pet?.species ?? 'pet'}
        owner={owner && { ...owner, avatarSrc: avatarUrl(owner.userId) }}
        onOwner={owner ? () => onOwner({ id: owner.userId, name: owner.name, avatarSrc: avatarUrl(owner.userId) }) : undefined}
        knownBy={ready?.knownBy && { count: ready.knownBy.count, recent: ready.knownBy.recent.map((p) => ({ ...p, avatarSrc: avatarUrl(p.userId) })) }} />
      {detail === 'failed' && <StatusMessage tone="error" text={t('pet_page.failed')} actionLabel={t('action.retry')} onAction={loadDetail} />}
      <div ref={pawsRef}>
        <PawBookPreview state={paws.state} petName={name} avatarSrc={avatarUrl} onChoose={(message) => void paws.controller.change(message)}
          onOpenAll={() => setBookOpen(true)} onRetry={() => void paws.controller.refresh()} />
      </div>
      <PostThumbGrid posts={Array.isArray(posts) ? posts : []} loading={posts === null} failed={posts === 'failed'} onRetry={loadPosts} onOpen={nav.openPost} />
      {ready && <PetCardTeaser unlocked={ready.collected || ready.own} stickerSrc={stickerUrl(petId, 128)}
        onOpen={() => void card.show(petId, name)} onPlay={onPlay} />}
      {bookOpen && <PawBook petName={name} stickerSrc={stickerUrl(petId, 128)} avatarSrc={avatarUrl}
        state={paws.state} onChange={paws.controller.change} onReply={paws.controller.reply} onRead={paws.controller.read}
        onMore={paws.controller.loadMore} onRetry={paws.controller.refresh} returnFocus={null} onClose={() => setBookOpen(false)} />}
      <PetDetailOverlay pet={card.open} playerId={playerId} community allowRemoval={false} onClose={card.close} onRetry={card.show} onOpenShop={onPlay} />
    </>
  );
}
