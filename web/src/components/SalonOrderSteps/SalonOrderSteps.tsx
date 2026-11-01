import type { Step } from '../../engine/salon';
import { useI18n } from '../../i18n';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './SalonOrderSteps.module.css';

export const STEP_ICON: Record<Step, IconName> = { bath: 'salon-bath', spa: 'salon-spa', dry: 'salon-dryer', trim: 'scissors', accessory: 'salon-bow' };

/** 服务单小夹板：每一步一个小图标，已完成的换成绿色勾，当前步骤高亮。 */
export function SalonOrderSteps({ steps, done }: { steps: Step[]; done: number }) {
  const { t } = useI18n();
  return (
    <ol className={styles.ticket}>
      {steps.map((step, i) => (
        <li key={`${step}-${i}`} className={styles.step} data-state={i < done ? 'done' : i === done ? 'current' : 'todo'}>
          <Icon name={STEP_ICON[step]} size={18} label={t(`salon.step.${step}`)} />
          {i < done ? <Icon name="selected-check" size={14} className={styles.check} /> : <span className={styles.mark} aria-hidden />}
        </li>
      ))}
    </ol>
  );
}
