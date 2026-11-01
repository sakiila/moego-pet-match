import { useI18n } from '../../i18n';
import { Avatar } from '../../ui/primitives/Avatar';
import { Icon } from '../../ui/primitives/Icon';
import type { CommunityPet } from '../../api/types';
import styles from './PetProfileHeader.module.css';

export interface PetProfilePerson {
  userId: string;
  name: string;
  avatarSrc?: string | null;
}

/** 宠物主页顶部：大贴纸、名字、主人（可点开名片）与认识人数。 */
export function PetProfileHeader({ name, stickerSrc, species, owner, onOwner, knownBy }: {
  name: string;
  stickerSrc: string;
  species: CommunityPet['species'];
  owner?: PetProfilePerson | null;
  onOwner?: () => void;
  /** null：读取中或不可见，不显示该行。 */
  knownBy?: { count: number; recent: PetProfilePerson[] } | null;
}) {
  const { t, locale } = useI18n();
  const extra = knownBy ? knownBy.count - knownBy.recent.length : 0;
  return (
    <header className={styles.hero}>
      <img className={styles.sticker} src={stickerSrc} alt="" width={168} height={168} />
      <h2 className={styles.name}>{name}</h2>
      {owner && (
        <button type="button" className={styles.owner} onClick={onOwner} disabled={!onOwner}>
          <Avatar name={owner.name} src={owner.avatarSrc} seed={owner.userId} size={28} />
          {t('pet_page.owner', { owner: owner.name, species: t(`community.species_${species}`) })}
          {onOwner && <Icon name="forward-arrow" size={14} />}
        </button>
      )}
      {knownBy && (
        <div className={styles.known}>
          <span>{knownBy.count ? t('pet_page.known', { count: knownBy.count.toLocaleString(locale) }) : t('pet_page.known_none')}</span>
          {knownBy.recent.length > 0 && (
            <span className={styles.faces}>
              {knownBy.recent.map((p) => <Avatar key={p.userId} name={p.name} src={p.avatarSrc} seed={p.userId} size={28} />)}
              {extra > 0 && <span className={styles.more}>+{extra}</span>}
            </span>
          )}
        </div>
      )}
    </header>
  );
}
