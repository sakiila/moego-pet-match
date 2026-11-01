import type { ReactNode } from 'react';
import { Button } from '../../ui/primitives/Button';
import { Icon, type IconName } from '../../ui/primitives/Icon';
import styles from './GameCard.module.css';

export interface GameCardProps {
  title: string;
  subtitle: string;
  art: 'poster' | 'plain';
  /** 无文字插画；标题、操作与数据均由组件渲染。 */
  cover?: string;
  /** 需要动态内容的海报插画；保持与静态封面同样的容器和文字层级。 */
  coverContent?: ReactNode;
  startLabel: string;
  onStart: () => void;
  startTestId?: string;
  stats?: { label: string; value: string; description?: string; icon?: IconName }[];
  leaderboardLabel?: string;
  leaderboardShortLabel?: string;
  onLeaderboard?: () => void;
}

/** 「一起玩」里的一张小游戏卡：标题、主按钮、统计胶囊与排行榜入口。 */
export function GameCard({ title, subtitle, art, cover, coverContent, startLabel, onStart, startTestId = 'open-shop', stats = [], leaderboardLabel, leaderboardShortLabel, onLeaderboard }: GameCardProps) {
  return (
    <article className={styles.card} data-art={art} data-custom-cover={coverContent ? true : undefined}>
      <div className={styles.hero}>
        <div className={styles.copy}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        {art === 'poster' && (coverContent ? <div className={styles.cover}>{coverContent}</div> : cover && <img className={styles.cover} src={cover} alt="" loading="lazy" decoding="async" width={1000} height={750} />)}
      </div>
      <div className={styles.footer}>
        <div className={styles.meta}>
          {stats.length > 0 && (
          <ul className={styles.stats} data-single={stats.length === 1 || undefined}>
            {stats.map(stat => <li key={stat.label} className={styles.stat} aria-label={stat.description} title={stat.description}>
              <span className={styles.statLabel}>{stat.label}</span><strong className={styles.statValue}>{stat.icon && <Icon name={stat.icon} size={20} />}{stat.value}</strong>
            </li>)}
          </ul>
          )}
          {onLeaderboard && leaderboardLabel && <button type="button" className={styles.link} onClick={onLeaderboard} aria-label={leaderboardLabel} title={leaderboardLabel}>
            <Icon name="leaderboard" size={16} />
            <span className={styles.linkLabel}>{leaderboardShortLabel ?? leaderboardLabel}</span>
            <Icon name="forward-arrow" size={12} />
          </button>
          }
        </div>
        <Button className={styles.start} onClick={onStart} data-testid={startTestId}>{startLabel}</Button>
      </div>
    </article>
  );
}
