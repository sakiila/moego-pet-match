import type { Accessory, Step, TrimStyle, UpgradeLine } from './types';

/** 美容台数值表。所有时间均为游戏时钟毫秒；改数值只改这里，服务端校验与前端共用。 */
export const SALON = {
  dayMs: 120_000,
  firstArrivalMs: 1_500,
  /** 到店间隔：第 1 天基准，之后每天缩短，不低于下限；每次在 ±jitter 内随机。 */
  arrivalBaseMs: 13_000,
  arrivalStepMs: 600,
  arrivalMinMs: 5_500,
  arrivalJitter: 0.2,
  /** 难度在第 15 天后封顶。 */
  difficultyCapDay: 15,
  /** 基础耐心：第 1 天基准，每天减少，不低于下限。 */
  patienceBaseMs: 45_000,
  patienceStepMs: 1_200,
  patienceMinMs: 26_000,
  /** 按住类步骤的基础时长。 */
  holdMs: { bath: 2_200, spa: 2_600, dry: 1_800 } as Record<'bath' | 'spa' | 'dry', number>,
  /** 每一步的基础价；配饰按款式另计。 */
  price: { bath: 40, spa: 60, dry: 30, trim: 50 } as Record<Exclude<Step, 'accessory'>, number>,
  accessoryPrice: { bow: 40, scarf: 45 } as Record<Accessory, number>,
  /** 准确度：每次选错扣 25%，最低 50%。 */
  mistakePenalty: 0.25,
  minAccuracy: 0.5,
  /** 速度系数：剩余耐心比例 r 时为 speedFloor + (1 - speedFloor) × r。 */
  speedFloor: 0.6,
  styles: ['round', 'square', 'lion'] as TrimStyle[],
} as const;

/** 顺序固定的步骤与所在工位。 */
export const STEP_ORDER = ['bath', 'spa', 'dry', 'trim', 'accessory'] as const;
export const STEP_STATION = { bath: 'bath', spa: 'bath', dry: 'dry', trim: 'trim', accessory: 'accessory' } as const;
export const HOLD_STEPS = new Set<Step>(['bath', 'spa', 'dry']);

export interface UpgradeLevel {
  cost: number;
  /** 最早可购买的天数（打烊后决定下一天，按「即将开始的那一天」判断）。 */
  minDay: number;
}

/**
 * 三条升级线各 4 级。效果：
 * - speed：按住时长倍率；
 * - service：L1 修剪、L2 蝴蝶结、L3 围巾、L4 SPA；
 * - waiting：L1 +1 座位、L2 耐心 ×1.25、L3 +1 座位、L4 耐心 ×1.5。
 */
export const UPGRADES: Record<UpgradeLine, UpgradeLevel[]> = {
  speed: [{ cost: 600, minDay: 2 }, { cost: 1_400, minDay: 3 }, { cost: 2_600, minDay: 5 }, { cost: 4_200, minDay: 8 }],
  service: [{ cost: 900, minDay: 2 }, { cost: 2_800, minDay: 4 }, { cost: 3_600, minDay: 6 }, { cost: 5_000, minDay: 6 }],
  waiting: [{ cost: 700, minDay: 2 }, { cost: 1_600, minDay: 3 }, { cost: 3_000, minDay: 5 }, { cost: 4_800, minDay: 8 }],
};

export const SPEED_FACTOR = [1, 0.85, 0.72, 0.6, 0.5];
export const SEATS = [2, 3, 3, 4, 4];
export const PATIENCE_FACTOR = [1, 1, 1.25, 1.25, 1.5];

/** 第二轮趣味规则（design/reviews/2026-10-30-grooming-salon「第二轮」）。 */
export const FUN = {
  /** 按住类步骤：进度达到 perfectFrom 后松手算完美；到 1 自动完成但不算完美。 */
  perfectFrom: 0.8,
  perfectBonus: 1.15,
  /** 连击倍率 = 1 + comboStep × min(连击 − 1, comboCap)。 */
  comboStep: 0.05,
  comboCap: 6,
  /** 三档目标占当天基础价总和的比例，以及对应的星级奖励比例（下标为星数）。 */
  starTargets: [0.4, 0.6, 0.8],
  starBonus: [0, 0, 0.05, 0.1],
  /** 小脾气：第 2 天起按种子出现。 */
  traitFromDay: 2,
  hastyChance: 0.15,
  cleanChance: 0.15,
  trait: {
    hasty: { patience: 0.7, tip: 1.3 },
    clean: { patience: 1, tipPerfect: 1.3, tipNotPerfect: 0.8 },
    regular: { patience: 1.2, tip: 1.2 },
    vip: { patience: 0.6, tip: 2 },
  },
  /** 小插曲：第 3 天起每天 0–2 个，发生在 [incidentFromMs, incidentToMs]。 */
  incidentFromDay: 3,
  incidentFromMs: 20_000,
  incidentToMs: 90_000,
  bubbleCount: 5,
  bubbleWindowMs: 5_000,
  bathBlockMs: 8_000,
  rainMs: 30_000,
  rainFactor: 2 / 3,
} as const;

