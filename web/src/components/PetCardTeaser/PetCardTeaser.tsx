import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import styles from './PetCardTeaser.module.css';

/** 宠物主页底部的图鉴卡入口：已收集或自家宠物可翻开看生活照与主人说，未收集提示去游戏里遇见。 */
export function PetCardTeaser({ unlocked, stickerSrc, onOpen, onPlay }: {
  unlocked: boolean;
  stickerSrc: string;
  onOpen: () => void;
  onPlay: () => void;
}) {
  const { t } = useI18n();
  return (
    <section className={styles.teaser} data-unlocked={unlocked || undefined}>
      <span className={styles.card} aria-hidden>
        {unlocked ? <img src={stickerSrc} alt="" width={64} height={64} /> : <Icon name="uncollected-bookmark" size={36} />}
      </span>
      <span className={styles.text}>
        <strong>{t('pet_page.card_title')}</strong>
        {!unlocked && <span className={styles.hint}>{t('pet_page.card_locked')}</span>}
      </span>
      <button type="button" className={styles.action} onClick={unlocked ? onOpen : onPlay}>
        {t(unlocked ? 'pet_page.card_open' : 'pet_page.card_go')}
      </button>
    </section>
  );
}
