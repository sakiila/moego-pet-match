import { useI18n } from '../../i18n';
import { Avatar } from '../../ui/primitives/Avatar';
import { Icon } from '../../ui/primitives/Icon';
import styles from './StarPetCard.module.css';

export interface StarPetCardProps {
  name: string;
  stickerSrc: string;
  /** 主人（姓名、头像）；名录未读到或没有主人时省略。 */
  owner?: { userId: string; name: string; avatarSrc?: string } | null;
  onOpen: () => void;
  onGreet: () => void;
}

/** 社区首屏「今日来串门」：点宠物看主页，打招呼进入爪印区。 */
export function StarPetCard({ name, stickerSrc, owner, onOpen, onGreet }: StarPetCardProps) {
  const { t } = useI18n();
  return (
    <article className={styles.card} data-testid="star-pet">
      <button type="button" className={styles.profile} onClick={onOpen} aria-label={t('pet_page.title', { pet: name })}>
        <img className={styles.sticker} src={stickerSrc} alt="" width={112} height={112} />
        <span className={styles.body}>
          <span className={styles.label}>{t('community.star_label')}</span>
          <strong className={styles.name}>{name}</strong>
          {owner && (
            <span className={styles.owner}>
              <Avatar name={owner.name} src={owner.avatarSrc} seed={owner.userId} size={24} />
              <span>{t('community.star_owner', { owner: owner.name })}</span>
            </span>
          )}
          <span className={styles.open}>
            {t('community.star_open')}
            <Icon name="forward-arrow" size={14} />
          </span>
        </span>
      </button>
      <div className={styles.footer}>
        <p className={styles.invite}>{t('community.star_invite')}</p>
        <button type="button" className={styles.greet} onClick={onGreet}>{t('community.meet_action')}</button>
      </div>
    </article>
  );
}
