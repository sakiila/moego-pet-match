import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './EntryRow.module.css';

/** 单行入口：左图标、文字、右箭头（如我家「我的动态」）。 */
export function EntryRow({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <Icon name={icon} size={28} />
      <span className={styles.label}>{label}</span>
      <Icon name="forward-arrow" size={16} />
    </button>
  );
}
