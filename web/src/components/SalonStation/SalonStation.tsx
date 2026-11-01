import type { KeyboardEvent, PointerEvent } from 'react';
import type { Station, Step } from '../../engine/salon';
import { useI18n } from '../../i18n';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import { SalonGuest, type SalonGuestActivity, type SalonGuestFlash, type SalonGuestTrait } from '../SalonGuest/SalonGuest';
import { SalonOrderSteps } from '../SalonOrderSteps/SalonOrderSteps';
import styles from './SalonStation.module.css';

/** 泡泡溢出时五个泡泡的位置（占工位的百分比）。 */
const BUBBLE_SPOTS = [[14, 18], [58, 14], [30, 48], [66, 52], [16, 74], [52, 78]];

const STATION_ICON: Record<Station, IconName> = { bath: 'salon-bath', dry: 'salon-dryer', trim: 'salon-trim', accessory: 'salon-accessory-box' };

export interface SalonStationGuest {
  name: string;
  stickerSrc: string;
  steps: Step[];
  done: number;
  /** 剩余耐心比例 0–1。 */
  patience: number;
  /** hold：按住完成；choose：选造型或配饰；move：本工位已做完，等着被送去下一站。 */
  mode: 'hold' | 'choose' | 'move';
  /** 按住类：当前步骤进度 0–1；正在按住时为 true；完美区起点。 */
  progress?: number;
  holding?: boolean;
  perfectFrom?: number;
  holdLabel?: string;
  /** 进度进入完美区时的提示（如「松手！」）。 */
  releaseLabel?: string;
  options?: { value: string; label: string; icon: IconName }[];
  /** move：下一站名称。 */
  nextStation?: string;
  /** 这位客人被选中，等待送往其他工位。 */
  selected?: boolean;
  /** 正被拖走：原位置变淡。 */
  dragging?: boolean;
  trait?: SalonGuestTrait;
  activity?: SalonGuestActivity;
  flash?: SalonGuestFlash;
}

export type SalonStationState =
  | { kind: 'locked'; unlockDay?: number }
  | { kind: 'empty'; /** 已选中或正在拖动的客人可以送到这里。 */ target?: boolean }
  | { kind: 'busy'; guest: SalonStationGuest };

/** 美容台的一个工位：空着可接客、按住完成洗澡吹干、修剪与配饰点选，锁住时显示开放天数；可叠加泡泡、停用与小费飘字。 */
export function SalonStation({ station, state, float, bubbles, blockedSeconds, onTap, onGuestPointerDown, onHoldStart, onHoldEnd, onChoose, onPop }: {
  station: Station;
  state: SalonStationState;
  /** 结账等一次性的飘字，key 变化即重播。 */
  float?: { key: number; text: string };
  /** 泡泡溢出：剩余泡泡数，点掉一个调用 onPop。 */
  bubbles?: number;
  /** 洗澡池停用中：剩余秒数。 */
  blockedSeconds?: number;
  /** 空工位接收选中的客人，或用键盘选中本工位上做完的客人。 */
  onTap?: () => void;
  /** 本工位做完的客人：按下开始拖动（或轻点选中）。 */
  onGuestPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
  onChoose?: (option: string) => void;
  onPop?: () => void;
}) {
  const { t } = useI18n();
  const label = t(`salon.station.${station}`);
  const head = (
    <span className={styles.head}>
      <span className={styles.badge}><Icon name={STATION_ICON[station]} size={26} /></span>
      <span className={styles.name}>{label}</span>
    </span>
  );
  const overlays = (
    <>
      {float && <span key={float.key} className={styles.float} aria-hidden><Icon name="salon-tip-jar" size={22} />{float.text}</span>}
      {blockedSeconds !== undefined && blockedSeconds > 0 && (
        <span className={styles.blocked} role="status">{t('salon.bath_blocked', { seconds: blockedSeconds })}</span>
      )}
      {!!bubbles && (
        <span className={styles.bubbles}>
          {Array.from({ length: bubbles }, (_, i) => (
            <button key={i} type="button" className={styles.bubble} style={{ ['--i' as string]: i, left: `${BUBBLE_SPOTS[i % BUBBLE_SPOTS.length][0]}%`, top: `${BUBBLE_SPOTS[i % BUBBLE_SPOTS.length][1]}%` }} onPointerDown={(e) => { e.preventDefault(); onPop?.(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPop?.(); } }} aria-label={t('salon.pop_bubble')} />
          ))}
        </span>
      )}
    </>
  );
  if (state.kind === 'locked') {
    return (
      <section className={styles.card} data-station={station} data-state="locked" aria-label={label}>
        {head}
        <span className={styles.locked}>
          <Icon name="salon-lock" size={44} />
          <span>{state.unlockDay ? t('salon.locked_day', { day: state.unlockDay }) : t('salon.locked')}</span>
        </span>
      </section>
    );
  }
  if (state.kind === 'empty') {
    return (
      <div className={styles.cell} data-station={station}>
        <button type="button" className={styles.card} data-station={station} data-state="empty" data-target={state.target || undefined}
          onClick={onTap} disabled={!state.target} aria-label={state.target ? `${label} · ${t('salon.move_here')}` : `${label} · ${t('salon.empty_station')}`}>
          {head}
          <span className={styles.hint}>{state.target ? t('salon.move_here') : t('salon.empty_station')}</span>
        </button>
        {overlays}
      </div>
    );
  }
  const guest = state.guest;
  const inZone = guest.progress !== undefined && guest.perfectFrom !== undefined && guest.progress >= guest.perfectFrom;
  const figure = (
    <SalonGuest name={guest.name} stickerSrc={guest.stickerSrc} patience={guest.patience} progress={guest.mode === 'hold' ? guest.progress ?? 0 : undefined}
      perfectFrom={guest.mode === 'hold' ? guest.perfectFrom : undefined} trait={guest.trait} activity={guest.activity} flash={guest.flash}
      selected={guest.selected} dimmed={guest.dragging} />
  );
  const start = (e: PointerEvent) => {
    e.preventDefault();
    // 手指滑出卡片也算继续按住；捕获失败（触点已失效）不影响开始按住。
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
    onHoldStart?.();
  };
  const key = (down: boolean) => (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (down && !e.repeat) onHoldStart?.();
    if (!down) onHoldEnd?.();
  };
  return (
    <section className={styles.card} data-station={station} data-state="busy" data-selected={guest.selected || undefined} aria-label={`${label} · ${guest.name}`}>
      {head}
      <span className={styles.ticket}><SalonOrderSteps steps={guest.steps} done={guest.done} /></span>
      {guest.mode === 'hold' ? (
        <button type="button" className={styles.stage} data-holding={guest.holding || undefined}
          onPointerDown={start} onPointerUp={onHoldEnd} onPointerCancel={onHoldEnd} onLostPointerCapture={onHoldEnd}
          onKeyDown={key(true)} onKeyUp={key(false)} onContextMenu={(e) => e.preventDefault()} aria-label={guest.holdLabel}>
          {figure}
          <span className={styles.hint} data-zone={inZone || undefined}>{inZone ? guest.releaseLabel : guest.holdLabel}</span>
        </button>
      ) : guest.mode === 'move' ? (
        // 指针：按下拖走或轻点选中（由 onGuestPointerDown 区分）；键盘：回车选中。
        <button type="button" className={styles.stage} data-drag onPointerDown={onGuestPointerDown}
          onClick={(e) => { if (e.detail === 0) onTap?.(); }} aria-pressed={guest.selected}>
          {figure}
          <span className={styles.hint}>{guest.nextStation && t('salon.next_station', { station: guest.nextStation })}</span>
        </button>
      ) : (
        <span className={styles.stage}>
          {figure}
          <span className={styles.options}>
            {guest.options?.map((o) => (
              <button key={o.value} type="button" className={styles.option} onClick={() => onChoose?.(o.value)}>
                <Icon name={o.icon} size={32} />
                <span>{o.label}</span>
              </button>
            ))}
          </span>
        </span>
      )}
      {overlays}
    </section>
  );
}
