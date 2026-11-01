import type { GameMode } from '../api/types';
import type { MessageKey } from '../i18n';
import shopCover from '../ui/art/game-cards-poster-v1/shop.webp';
import rescueCover from '../ui/art/game-cards-poster-v1/rescue.webp';
import salonCover from '../ui/art/game-cards-poster-v1/salon-v3.webp';

/**
 * 「一起玩」的小游戏注册表。接入新游戏只需：
 * 1. 在这里加一项（文案 key 写进 zh / en 与 UI_COPY）；
 * 2. 实现它自己的开局与对局页面，并在 App 的 onStart 分支里接上；
 * 3. 若成绩要上榜，服务端为它加一个 mode（排行榜、结算按 mode 区分）。
 * 卡片外观、统计、排行榜入口与「更多小游戏」都由一起玩页按本表统一渲染，不必改页面布局。
 */
interface MiniGameCard {
  id: string;
  title: MessageKey;
  subtitle: MessageKey;
  start: MessageKey;
  art: 'poster' | 'plain';
  cover?: string;
  /** 卡片是否显示今日最好与名次（来自该模式的今日榜）。 */
  todayRank: boolean;
  /** 是否显示连续开工天数（目前只按普通局计算）。 */
  streak: boolean;
}

export type MiniGame = MiniGameCard & (
  | { kind: 'match3'; mode: GameMode }
  | { kind: 'pet-rescue'; todayRank: false; streak: false }
  /** 多天经营：进度存在服务端，不上排行榜（design/reviews/2026-10-30-grooming-salon）。 */
  | { kind: 'salon'; todayRank: false; streak: false }
);

export const MINI_GAMES: readonly MiniGame[] = [
  { id: 'shop', kind: 'match3', mode: 'normal', title: 'play.shop_title', subtitle: 'play.shop_subtitle', start: 'action.open_shop', art: 'poster', cover: shopCover, todayRank: true, streak: true },
  { id: 'pet-rescue', kind: 'pet-rescue', title: 'play.rescue_title', subtitle: 'play.rescue_subtitle', start: 'play.rescue_start', art: 'poster', cover: rescueCover, todayRank: false, streak: false },
  { id: 'salon', kind: 'salon', title: 'play.salon_title', subtitle: 'play.salon_subtitle', start: 'play.salon_start', art: 'poster', cover: salonCover, todayRank: false, streak: false },
];

/** 是否还在筹备更多小游戏：为真时列表末尾显示「更多小游戏筹备中」。 */
export const MORE_GAMES_COMING = true;
