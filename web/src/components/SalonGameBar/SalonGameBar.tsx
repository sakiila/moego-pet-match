import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import logoSrc from '../../ui/art/moego-logo.webp';
import styles from './SalonGameBar.module.css';

/** 营业中的品牌行（图稿 salon-3d-v5）：左侧 MoeGo 字标，右侧设置与返回；两者都会先停表。 */
export function SalonGameBar({ onSettings, onBack }: { onSettings: () => void; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <div className={styles.bar}>
      <img className={styles.logo} src={logoSrc} alt="MoeGo" width={120} height={32} />
      <span className={styles.actions}>
        <button type="button" className={styles.button} onClick={onSettings} aria-label={t('salon.settings')}><Icon name="settings" size={32} /></button>
        <button type="button" className={styles.button} data-tone="brand" onClick={onBack} aria-label={t('salon.back')}><Icon name="back" size={32} /></button>
      </span>
    </div>
  );
}
