import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import styles from './SalonStatusBar.module.css';

/** 营业中的状态条：第几天、剩余时间、今日小费与暂停。小费不带货币符号。 */
export function SalonStatusBar({ day, remainingMs, tips, onPause }: { day: number; remainingMs: number; tips: number; onPause?: () => void }) {
  const { t, locale } = useI18n();
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <div className={styles.bar}>
      <span className={styles.cell}>
        <Icon name="salon-calendar" size={28} />
        <strong>{t('salon.day', { day })}</strong>
      </span>
      <span className={styles.cell} data-urgent={seconds <= 10 || undefined} aria-label={`${t('salon.time_left')} ${clock}`}>
        <Icon name="round-clock" size={28} />
        <strong className={styles.number}>{clock}</strong>
      </span>
      <span className={styles.cell} aria-label={`${t('salon.tips')} ${tips}`}>
        <Icon name="salon-tip-jar" size={28} />
        <strong className={styles.number}>{tips.toLocaleString(locale)}</strong>
      </span>
      {onPause && (
        <button type="button" className={styles.pause} onClick={onPause} aria-label={t('salon.pause')}>
          <Icon name="salon-pause" size={36} />
        </button>
      )}
    </div>
  );
}
