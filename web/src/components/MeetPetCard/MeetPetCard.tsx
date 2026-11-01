import { useI18n } from '../../i18n';
import type { CommunityPet } from '../../api/types';
import styles from './MeetPetCard.module.css';

/** 时间线中穿插的「认识一下」：点卡片看这只宠物，点「打个招呼」去留爪印。 */
export function MeetPetCard({ name, ownerName, species, stickerSrc, onOpen, onGreet }: {
  name: string;
  ownerName?: string | null;
  species: CommunityPet['species'];
  stickerSrc: string;
  onOpen: () => void;
  onGreet: () => void;
}) {
  const { t } = useI18n();
  return (
    <article className={styles.card}>
      <span className={styles.label}>{t('community.meet_label')}</span>
      <div className={styles.content}>
        <button type="button" className={styles.open} onClick={onOpen}>
          <img className={styles.sticker} src={stickerSrc} alt="" width={60} height={60} loading="lazy" />
          <span className={styles.text}>
            <strong className={styles.title}>{t('community.meet_title', { pet: name })}</strong>
            <span className={styles.meta}>
              {ownerName
                ? t('community.meet_owner', { owner: ownerName, species: t(`community.species_${species}`) })
                : t('community.meet_owner_none')}
            </span>
          </span>
        </button>
        <button type="button" className={styles.greet} onClick={onGreet}>{t('community.meet_action')}</button>
      </div>
    </article>
  );
}
