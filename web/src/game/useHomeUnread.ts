import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { socialApi } from '../api/social';
import type { PawNotice } from '../api/types';

const sum = (notices: PawNotice[]) => notices.reduce((total, n) => total + n.count, 0);
const EVENT = 'pet-match:home-unread-changed';
/** 已读等操作确认后调用，让「我家」角标重新读取。 */
export function homeUnreadChanged() { window.dispatchEvent(new Event(EVENT)); }

/**
 * 「我家」栏角标：自家宠物的新爪印、自己留言收到的回爪与动态墙未读消息之和。
 * 只在改版开启且已登录时读取；refreshKey 变化（如切换页面）与回到前台时重读，失败沿用上次结果。
 */
export function useHomeUnread(playerId: string | null, social: boolean, refreshKey: string): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!playerId) {
      setCount(0);
      return;
    }
    let cancelled = false;
    const load = async () => {
      const [paws, notices] = await Promise.all([
        api.getPawNotices(playerId).catch(() => null),
        social ? socialApi.notices().then((page) => page.unreadCount, () => null) : 0,
      ]);
      if (cancelled || !paws || notices === null) return;
      setCount(sum(paws.messages) + sum(paws.replies) + notices);
    };
    void load();
    const visible = () => { if (document.visibilityState === 'visible') void load(); };
    window.addEventListener('pet-match:paws-changed', load);
    window.addEventListener(EVENT, load);
    document.addEventListener('visibilitychange', visible);
    return () => {
      cancelled = true;
      window.removeEventListener('pet-match:paws-changed', load);
      window.removeEventListener(EVENT, load);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [playerId, social, refreshKey]);
  return count;
}
