import { useI18n } from '../../i18n';
import styles from './SalonGoalBar.module.css';

/** 今日目标：小费进度条上三颗星（达到为金色），右侧连击胶囊；连击变化时跳一下。 */
export function SalonGoalBar({ progress, stars, combo }: {
  /** 当日小费 / 满额，0–1。 */
  progress: number;
  /** 三颗星在条上的位置（0–1）与是否达到。 */
  stars: { at: number; reached: boolean }[];
  combo: number;
}) {
  const { t } = useI18n();
  const reached = stars.filter((s) => s.reached).length;
  return (
    <div className={styles.goal}>
      <span className={styles.label}>{t('salon.goal')}</span>
      <span className={styles.track} role="progressbar" aria-label={t('salon.goal_stars', { count: reached })}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <span className={styles.fill} style={{ width: `${Math.round(progress * 100)}%` }} />
        {stars.map((s, i) => (
          <span key={i} className={styles.star} data-reached={s.reached || undefined} style={{ left: `${s.at * 100}%` }} aria-hidden />
        ))}
      </span>
      {combo >= 2 && <span key={combo} className={styles.combo}>{t('salon.combo', { count: combo })}</span>}
    </div>
  );
}
