import type { AchievementId } from '../../api/types';
import type { PlayerLikesState } from '../../game/playerLikes';
import { Avatar } from '../../ui/primitives/Avatar';
import { AchievementBadge } from '../AchievementBadge/AchievementBadge';
import { PlayerLikesPill } from '../PlayerLikes/PlayerLikes';
import styles from './HomeProfileCard.module.css';

/** 我家顶部的个人卡：头像、姓名与称号为一组，右侧展示收到的赞。 */
export function HomeProfileCard({ name, userId, avatarSrc, equippedTitle, likes, onProfile, onTitles }: {
  name: string;
  userId: string;
  avatarSrc?: string | null;
  equippedTitle?: AchievementId | null;
  likes: PlayerLikesState;
  /** 打开自己的名片（点赞数）。 */
  onProfile: () => void;
  onTitles?: () => void;
}) {
  return (
    <section className={styles.card}>
      <Avatar name={name} src={avatarSrc} seed={userId} size={40} />
      <div className={styles.body}>
        <strong className={styles.name}>{name}</strong>
        {equippedTitle && (
          <button type="button" className={styles.title} onClick={onTitles} disabled={!onTitles}>
            <AchievementBadge id={equippedTitle} chip />
          </button>
        )}
      </div>
      <PlayerLikesPill state={likes} onOpen={onProfile} />
    </section>
  );
}
