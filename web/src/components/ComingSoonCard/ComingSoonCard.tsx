import { Icon } from '../../ui/primitives/Icon';
import styles from './ComingSoonCard.module.css';

/** 一起玩列表末尾的低调占位：告诉大家还会有新的小游戏，不可点击。 */
export function ComingSoonCard({ text }: { text: string }) {
  return (
    <div className={styles.card} role="note">
      <Icon name="paw-print-muted" size={40} />
      <span>{text}</span>
    </div>
  );
}
