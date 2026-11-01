import type { ReactNode } from 'react';
import styles from './StickyActions.module.css';

/** 贴在页面底部的主操作区：内容较长时也始终可见（如美容台后台的「开门营业」）。 */
export function StickyActions({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}
