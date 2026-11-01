import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import type { Station } from '../../engine/salon';
import { useI18n } from '../../i18n';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import type { SceneAnchor } from '../SalonScene3D/SalonScene3D';
import styles from './SalonSceneSpot.module.css';

/** 泡泡溢出时泡泡在可点范围里的位置（百分比）。 */
const BUBBLE_SPOTS = [[18, 30], [60, 24], [36, 52], [70, 56], [22, 74], [54, 78]];

/**
 * 3D 小店里一个位置的 DOM 叠层：按投影铺一块透明的可点范围（工位带 data-station 供拖放判断），
 * 头顶放标签，底部放造型 / 配饰选项；可叠加泡泡、停用说明、未开放说明与小费飘字。
 */
export function SalonSceneSpot({ anchor, station, label, tag, options, onChoose, bubbles, onPop, blocked, locked, float, onPointerDown, onPointerUp, onPointerCancel, onClick }: {
  anchor: SceneAnchor;
  /** 工位：拖动客人松手时据此判断落点。 */
  station?: Station;
  /** 可点范围的读屏名称。 */
  label: string;
  tag?: ReactNode;
  options?: { value: string; label: string; icon: IconName }[];
  onChoose?: (value: string) => void;
  bubbles?: number;
  onPop?: () => void;
  blocked?: string;
  locked?: string;
  float?: { key: number; text: string };
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp?: (e: PointerEvent<HTMLElement>) => void;
  onPointerCancel?: (e: PointerEvent<HTMLElement>) => void;
  onClick?: () => void;
}) {
  const { t } = useI18n();
  const { rect, head } = anchor;
  const box: CSSProperties = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
  return (
    <>
      <div className={styles.hit} style={box} data-station={station} role="button" tabIndex={0} aria-label={label}
        onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel} onLostPointerCapture={onPointerCancel}
        onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }} />
      {tag && <div className={styles.head} style={{ left: head.x, top: head.y }}>{tag}</div>}
      {locked && <span className={styles.note} style={{ left: rect.left + rect.width / 2, top: rect.top + rect.height * 0.55 }}><Icon name="salon-lock" size={18} />{locked}</span>}
      {blocked && <span className={styles.note} data-tone="blocked" role="status" style={{ left: rect.left + rect.width / 2, top: rect.top + rect.height * 0.8 }}>{blocked}</span>}
      {float && <span key={float.key} className={styles.float} style={{ left: head.x, top: head.y }} aria-hidden><Icon name="salon-tip-jar" size={22} />{float.text}</span>}
      {options && (
        <div className={styles.options} style={{ left: rect.left + rect.width / 2, top: rect.top + rect.height - 8 }}>
          {options.map((o) => (
            <button key={o.value} type="button" className={styles.option} onClick={() => onChoose?.(o.value)}>
              <Icon name={o.icon} size={24} />
              <span>{o.label}</span>
            </button>
          ))}
        </div>
      )}
      {!!bubbles && (
        <div className={styles.bubbles} style={box}>
          {Array.from({ length: bubbles }, (_, i) => (
            <button key={i} type="button" className={styles.bubble} aria-label={t('salon.pop_bubble')}
              style={{ ['--i' as string]: i, left: `${BUBBLE_SPOTS[i % BUBBLE_SPOTS.length][0]}%`, top: `${BUBBLE_SPOTS[i % BUBBLE_SPOTS.length][1]}%` }}
              onPointerDown={(e) => { e.preventDefault(); onPop?.(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPop?.(); } }} />
          ))}
        </div>
      )}
    </>
  );
}
