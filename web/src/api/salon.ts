import type { UpgradeLine, Upgrades } from '../engine/salon';

/** 美容台进度：day 为下一个要营业的天数；openDay 为当天已开门、尚未日结的凭证。 */
export interface SalonProgress {
  day: number;
  coins: number;
  upgrades: Upgrades;
  openDay: SalonTicket | null;
}

/** 开门凭证：服务端决定当天的种子、客人名单与升级快照，前端据此生成同一份到店计划。 */
export interface SalonTicket {
  dayId: string;
  day: number;
  seed: number;
  pets: { petId: string; name: string }[];
  upgrades: Upgrades;
  /** 熟客：开门时玩家在爪印簿留过爪印的当天客人。 */
  regulars: string[];
}

/** 前端提交的日结（由引擎 summarize 得到）。 */
export interface SalonDayReport {
  tips: number;
  servedCount: number;
  leftCount: number;
  servedPets: string[];
}

export interface SalonCloseResult {
  progress: SalonProgress;
  newCollected: { petId: string; name: string }[];
  unlockedTitles: string[];
  /** 服务端按当天目标重算的星数与已计入余额的星级奖励。 */
  stars: number;
  starBonus: number;
}

export type { UpgradeLine };
