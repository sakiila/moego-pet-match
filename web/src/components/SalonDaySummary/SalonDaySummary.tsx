import { useI18n } from '../../i18n';
import { Button } from '../../ui/primitives/Button';
import { Icon } from '../../ui/primitives/Icon';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import styles from './SalonDaySummary.module.css';

export interface SalonDaySummaryProps {
  day: number;
  tips: number;
  servedCount: number;
  /** 0–1。 */
  goodRate: number;
  fastestMs: number | null;
  /** 0–3 星；星级奖励由服务端计入，提交成功前为 null。 */
  stars: number;
  starBonus: number | null;
  perfectCount: number;
  maxCombo: number;
  newPets: { petId: string; name: string; stickerSrc: string }[];
  /** 正在提交日结；提交成功前不能离开。 */
  saving?: boolean;
  failed?: boolean;
  onRetry?: () => void;
  onShop: () => void;
  onNextDay: () => void;
}

/** 打烊日结：挂牌、今日小费小票、新认识的毛孩子与两个去向。 */
export function SalonDaySummary({ day, tips, servedCount, goodRate, fastestMs, stars, starBonus, perfectCount, maxCombo, newPets, saving = false, failed = false, onRetry, onShop, onNextDay }: SalonDaySummaryProps) {
  const { t, locale } = useI18n();
  const busy = saving || failed;
  return (
    <section className={styles.summary}>
      <div className={styles.sign}>
        <strong>{t('salon.closed')}</strong>
        <span>{t('salon.day', { day })}</span>
      </div>
      <div className={styles.stars} role="img" aria-label={t('salon.goal_stars', { count: stars })}>
        {[0, 1, 2].map((i) => <span key={i} className={styles.star} data-reached={i < stars || undefined} style={{ ['--i' as string]: i }} />)}
      </div>
      <div className={styles.receipt}>
        <span className={styles.label}>{t('salon.today_tips')}</span>
        <span className={styles.total}><Icon name="salon-tip-jar" size={40} />{tips.toLocaleString(locale)}</span>
        {!!starBonus && <span className={styles.bonus}>{t('salon.star_bonus', { bonus: starBonus.toLocaleString(locale) })}</span>}
        <dl className={styles.rows}>
          <div><dt><Icon name="salon-guests" size={26} />{t('salon.served')}</dt><dd>{t('salon.served_value', { count: servedCount })}</dd></div>
          <div><dt><Icon name="salon-good" size={26} />{t('salon.good_rate')}</dt><dd>{Math.round(goodRate * 100)}%</dd></div>
          <div><dt><Icon name="selected-check" size={26} />{t('salon.perfects')}</dt><dd>{t('salon.perfects_value', { count: perfectCount })}</dd></div>
          <div><dt><Icon name="salon-guests" size={26} />{t('salon.max_combo')}</dt><dd>{maxCombo ? t('salon.combo', { count: maxCombo }) : '—'}</dd></div>
          <div><dt><Icon name="salon-stopwatch" size={26} />{t('salon.fastest')}</dt><dd>{fastestMs === null ? '—' : t('salon.fastest_value', { seconds: Math.round(fastestMs / 1000) })}</dd></div>
        </dl>
      </div>
      {newPets.length > 0 && (
        <div className={styles.pets}>
          <h2 className={styles.petsTitle}>{t('salon.new_pets')} {newPets.length}</h2>
          <ul>
            {newPets.map((p) => (
              <li key={p.petId}>
                <span className={styles.newBadge}>{t('salon.new_badge')}</span>
                <img src={p.stickerSrc} alt="" width={72} height={72} />
                <span className={styles.petName}>{p.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {saving && <p className={styles.note} role="status">{t('salon.saving')}</p>}
      {failed && <StatusMessage tone="error" text={t('salon.save_failed')} actionLabel={t('salon.retry')} onAction={onRetry} />}
      <div className={styles.actions}>
        <Button size="lg" block onClick={onShop} disabled={busy}>{t('salon.to_shop')}</Button>
        <Button variant="secondary" block onClick={onNextDay} disabled={busy}>{t('salon.next_day')}</Button>
      </div>
    </section>
  );
}
