import { useEffect } from 'react';
import { Icon } from '../../ui/primitives/Icon';
import styles from './TabBar.module.css';

export type TabId = 'community' | 'play' | 'home';

export interface TabBarItem {
  id: TabId;
  label: string;
  /** 未读数量；0 或省略不显示角标，超过 99 显示 99+。 */
  unread?: number;
}

/** 社交为主改版的局外底部三栏：社区 / 一起玩 / 我家。全屏页（棋盘、报告、上传等）不显示。 */
export function TabBar({ items, active, onSelect, unreadLabel, docked = false }: {
  items: TabBarItem[];
  /** 固定在视口底部，并让页面底部让出栏高；陈列页不固定。 */
  docked?: boolean;
  active: TabId;
  onSelect: (id: TabId) => void;
  /** 读屏用的未读说明，如「{count} 条新互动」。 */
  unreadLabel: (count: number) => string;
}) {
  useEffect(() => {
    if (!docked) return;
    document.documentElement.dataset.tabBar = '';
    return () => { delete document.documentElement.dataset.tabBar; };
  }, [docked]);
  return (
    <nav className={styles.bar} data-docked={docked || undefined}>
      {items.map(({ id, label, unread = 0 }) => {
        const current = id === active;
        return (
          <button key={id} type="button" className={styles.tab} data-active={current || undefined}
            aria-current={current ? 'page' : undefined}
            aria-label={unread > 0 ? `${label} · ${unreadLabel(unread)}` : undefined}
            onClick={() => onSelect(id)} data-testid={`tab-${id}`}>
            <span className={styles.iconFrame}>
              <Icon name={current ? `tab-${id}-active` : `tab-${id}`} size={40} className={styles.icon} />
              {unread > 0 && <span className={styles.badge} aria-hidden>{unread > 99 ? '99+' : unread}</span>}
            </span>
            <span className={styles.label}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
