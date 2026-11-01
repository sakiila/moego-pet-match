import type { PointerEvent as ReactPointerEvent } from 'react';
import { Icon } from '../../ui/primitives/Icon';
import { SalonRings } from '../SalonRings/SalonRings';
import styles from './SalonGuest.module.css';

export type SalonGuestTrait = { kind: 'hasty' | 'clean' | 'regular' | 'vip'; label: string };
/** 工位上正在进行的动效：洗澡 / SPA 冒泡泡、吹干风线、修剪闪光。 */
export type SalonGuestActivity = 'bath' | 'spa' | 'dry' | 'snip';
/** 一次性的反馈：完成打勾、完美、选错抖动。key 变化即重播。 */
export type SalonGuestFlash = { key: number; kind: 'check' | 'perfect' | 'mistake'; label?: string };

/** 动效粒子的位置与大小（占贴纸的百分比 / 像素），按 activity 取用。 */
const SPOTS = [[18, 70, 10], [36, 78, 14], [54, 72, 9], [70, 80, 12], [26, 58, 8], [62, 60, 11]];

/**
 * 美容台的一位客人：贴纸外圈为服务进度环（带金色完美区），更外一圈细环为耐心（绿→黄→红），
 * 下方名字，上方小脾气标签；动效层只用代码实现，「减少动态效果」时静止。
 */
export function SalonGuest({ name, stickerSrc, size = 'lg', patience, progress, perfectFrom, trait, activity, flash, selected, dimmed, onPointerDown }: {
  name: string;
  stickerSrc: string;
  size?: 'lg' | 'sm';
  /** 剩余耐心比例 0–1。 */
  patience: number;
  /** 按住类步骤的进度 0–1；没有时不画进度环。 */
  progress?: number;
  /** 完美区起点（0–1），画成金色弧。 */
  perfectFrom?: number;
  trait?: SalonGuestTrait;
  activity?: SalonGuestActivity;
  flash?: SalonGuestFlash;
  selected?: boolean;
  /** 被拖起时原位置变淡。 */
  dimmed?: boolean;
  onPointerDown?: (e: ReactPointerEvent<HTMLSpanElement>) => void;
}) {
  return (
    <span className={styles.guest} data-size={size} data-selected={selected || undefined} data-dimmed={dimmed || undefined} onPointerDown={onPointerDown}>
      {trait && <span className={styles.trait} data-trait={trait.kind}>{trait.label}</span>}
      <span className={styles.ring}>
        <SalonRings patience={patience} progress={progress} perfectFrom={perfectFrom} />
        <img className={styles.sticker} src={stickerSrc} alt="" draggable={false} data-activity={activity} />
        {activity && (
          <span className={styles.fx} data-activity={activity} aria-hidden>
            {SPOTS.map(([x, y, size], i) => <i key={i} style={{ ['--i' as string]: i, ['--x' as string]: `${x}%`, ['--y' as string]: `${y}%`, ['--size' as string]: `${size}px` }} />)}
          </span>
        )}
        {flash && (
          <span key={flash.key} className={styles.flash} data-flash={flash.kind} aria-hidden>
            {flash.kind === 'check' && <span className={styles.check}><Icon name="selected-check" size={size === 'lg' ? 56 : 36} /></span>}
            {flash.kind === 'perfect' && <span className={styles.perfect}>{flash.label}</span>}
          </span>
        )}
      </span>
      <span className={styles.name} title={name}>{name}</span>
    </span>
  );
}
