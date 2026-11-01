import { useI18n } from '../../i18n';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './SalonUpgradeCard.module.css';

export interface SalonUpgradeCardProps {
  icon: IconName;
  title: string;
  description: string;
  /** owned：已买；buy：可以买（affordable 决定按钮是否可点）；locked：未开放，显示 lockedLabel。 */
  state: 'owned' | 'buy' | 'locked';
  cost?: number;
  affordable?: boolean;
  lockedLabel?: string;
  busy?: boolean;
  onBuy?: () => void;
}

/** 后台的一项升级：图标、名称、说明与右侧状态按钮；价格用小费罐图标加数字。 */
export function SalonUpgradeCard({ icon, title, description, state, cost, affordable = true, lockedLabel, busy = false, onBuy }: SalonUpgradeCardProps) {
  const { t, locale } = useI18n();
  return (
    <article className={styles.card} data-state={state}>
      <Icon name={icon} size={56} />
      <div className={styles.text}>
        <strong className={styles.title}>{title}</strong>
        <span className={styles.description}>{description}</span>
      </div>
      {state === 'owned' ? (
        <span className={styles.tag}>{t('salon.owned')}</span>
      ) : state === 'locked' ? (
        <span className={styles.tag}><Icon name="salon-lock" size={18} />{lockedLabel ?? t('salon.locked')}</span>
      ) : (
        <button type="button" className={styles.buy} onClick={onBuy} disabled={!affordable || busy}>
          <Icon name="salon-tip-jar" size={22} />
          {(cost ?? 0).toLocaleString(locale)}
        </button>
      )}
    </article>
  );
}
