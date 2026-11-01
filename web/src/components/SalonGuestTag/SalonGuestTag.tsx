import type { Step } from '../../engine/salon';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import type { SalonGuestFlash, SalonGuestTrait } from '../SalonGuest/SalonGuest';
import { SalonOrderSteps } from '../SalonOrderSteps/SalonOrderSteps';
import { SalonRings } from '../SalonRings/SalonRings';
import styles from './SalonGuestTag.module.css';

/**
 * 3D 小店里飘在贴纸立牌头顶的扁平标签：双环（中心为当前工位图标）、名牌、小脾气，
 * 工位上的客人旁边再挂一张小票。以底边中点对齐父元素给的位置。
 */
export function SalonGuestTag({ name, size = 'lg', patience, progress, perfectFrom, icon, steps, done = 0, trait, flash, hint, selected }: {
  name: string;
  size?: 'lg' | 'sm';
  patience: number;
  progress?: number;
  perfectFrom?: number;
  /** 环中心的小图标（当前步骤）。 */
  icon?: IconName;
  /** 提供时在名牌右侧挂小票。 */
  steps?: Step[];
  done?: number;
  trait?: SalonGuestTrait;
  flash?: SalonGuestFlash;
  /** 名牌下的一句提示（按住洗澡、松手！、送去吹风位…）。 */
  hint?: string;
  selected?: boolean;
}) {
  return (
    <span className={styles.tag} data-size={size} data-selected={selected || undefined}>
      {trait && <span className={styles.trait} data-trait={trait.kind}>{trait.label}</span>}
      <span className={styles.ring}>
        <SalonRings patience={patience} progress={progress} perfectFrom={perfectFrom} />
        {icon && <Icon name={icon} size={size === 'lg' ? 26 : 18} />}
        {flash && (
          <span key={flash.key} className={styles.flash} data-flash={flash.kind} aria-hidden>
            {flash.kind === 'check' ? <Icon name="selected-check" size={size === 'lg' ? 34 : 24} /> : flash.kind === 'perfect' ? <span className={styles.perfect}>{flash.label}</span> : null}
          </span>
        )}
      </span>
      <span className={styles.name} title={name}>{name}</span>
      {hint && <span className={styles.hint}>{hint}</span>}
      {steps && <span className={styles.ticket}><SalonOrderSteps steps={steps} done={done} /></span>}
    </span>
  );
}
