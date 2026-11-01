import type { PointerEvent } from 'react';
import type { Step } from '../../engine/salon';
import { useI18n } from '../../i18n';
import { Icon } from '../../ui/primitives/Icon';
import { SalonGuest, type SalonGuestTrait } from '../SalonGuest/SalonGuest';
import { SalonOrderSteps } from '../SalonOrderSteps/SalonOrderSteps';
import styles from './SalonWaitingBench.module.css';

export interface SalonSeatGuest {
  customerId: number;
  name: string;
  stickerSrc: string;
  steps: Step[];
  done: number;
  patience: number;
  selected?: boolean;
  dragging?: boolean;
  trait?: SalonGuestTrait;
}

/**
 * 等候区长椅：按住客人拖到工位，或轻点选中再点工位；空座位显示虚线圆。
 * VIP 坐在最前面的专座；生气离开的客人冒黑气淡出。
 */
export function SalonWaitingBench({ seats, vip, leaving = [], onGuestPointerDown, onSelect }: {
  seats: (SalonSeatGuest | null)[];
  vip?: SalonSeatGuest | null;
  leaving?: { key: number; name: string; stickerSrc: string }[];
  /** 指针按下：由页面区分拖动与轻点。 */
  onGuestPointerDown?: (customerId: number, e: PointerEvent<HTMLElement>) => void;
  /** 键盘选中（回车 / 空格）。 */
  onSelect: (customerId: number) => void;
}) {
  const { t } = useI18n();
  const guest = (seat: SalonSeatGuest, vipSeat = false) => (
    <button type="button" className={styles.guest} data-vip={vipSeat || undefined} aria-pressed={!!seat.selected}
      onPointerDown={(e) => onGuestPointerDown?.(seat.customerId, e)} onClick={(e) => { if (e.detail === 0) onSelect(seat.customerId); }}
      aria-label={`${seat.name} · ${t('salon.patience', { pet: seat.name })} ${Math.round(seat.patience * 100)}%`}>
      <SalonGuest size="sm" name={seat.name} stickerSrc={seat.stickerSrc} patience={seat.patience} trait={seat.trait} selected={seat.selected} dimmed={seat.dragging} />
      <SalonOrderSteps steps={seat.steps} done={seat.done} />
    </button>
  );
  return (
    <section className={styles.bench} aria-label={t('salon.waiting')}>
      <span className={styles.head}><Icon name="salon-bench" size={26} />{t('salon.waiting')}</span>
      <ul className={styles.seats}>
        {vip && <li key={`vip-${vip.customerId}`}>{guest(vip, true)}</li>}
        {seats.map((seat, i) => (
          <li key={seat ? seat.customerId : `empty-${i}`}>
            {seat ? guest(seat) : <span className={styles.empty} aria-label={t('salon.seat_empty')} />}
          </li>
        ))}
        {leaving.map((l) => (
          <li key={`left-${l.key}`} className={styles.leaving} aria-hidden>
            <span className={styles.storm} />
            <img src={l.stickerSrc} alt="" draggable={false} />
            <span className={styles.leftLabel}>{t('salon.angry', { pet: l.name })}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
