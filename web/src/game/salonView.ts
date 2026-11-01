import { baseTip, FUN, HOLD_STEPS, SALON, starTargets, SPEED_FACTOR, STEP_STATION, unlockedServices, UPGRADES, type DayState, type Station, type Step, type UpgradeLine, type Upgrades } from '../engine/salon';
import type { IconName } from '../ui/primitives/Icon';

export const STATIONS: Station[] = ['bath', 'dry', 'trim', 'accessory'];

export function stationUnlocked(upgrades: Upgrades, station: Station) {
  return station === 'trim' ? upgrades.service >= 1 : station === 'accessory' ? upgrades.service >= 2 : true;
}

export function holdNeed(upgrades: Upgrades, step: Step) {
  return Math.round(SALON.holdMs[step as 'bath' | 'spa' | 'dry'] * SPEED_FACTOR[upgrades.speed]);
}

export type StationView =
  | { kind: 'locked' }
  | { kind: 'empty'; target: boolean }
  | { kind: 'hold'; customerId: number; step: Step; progress: number; holding: boolean; perfectFrom: number }
  | { kind: 'choose'; customerId: number; step: 'trim' | 'accessory'; options: { value: string; icon: IconName }[] }
  | { kind: 'move'; customerId: number; next: Station };

const STYLE_ICON: Record<string, IconName> = { round: 'salon-style-round', square: 'salon-style-square', lion: 'salon-style-lion' };
const ACCESSORY_ICON: Record<string, IconName> = { bow: 'salon-bow', scarf: 'salon-scarf' };

/** 洗澡池被泡泡盖住或停用中：不能送客人进去，也不能按住。 */
export function bathBlocked(state: DayState) {
  return state.bubbles !== null || state.now < state.bathBlockedUntil;
}

/** 把引擎状态里的一个工位翻译成展示状态；selected 为玩家已选中（或正在拖动）、准备送走的客人。 */
export function stationView(state: DayState, station: Station, selected: number | null): StationView {
  if (!stationUnlocked(state.upgrades, station)) return { kind: 'locked' };
  const occupant = state.customers.find((c) => c.id === state.stations[station]);
  if (!occupant) {
    const chosen = state.customers.find((c) => c.id === selected);
    const next = chosen?.order.steps[chosen.done];
    return { kind: 'empty', target: !!next && STEP_STATION[next] === station && !(station === 'bath' && bathBlocked(state)) };
  }
  const step = occupant.order.steps[occupant.done];
  if (STEP_STATION[step] !== station) return { kind: 'move', customerId: occupant.id, next: STEP_STATION[step] };
  if (HOLD_STEPS.has(step)) {
    return { kind: 'hold', customerId: occupant.id, step, progress: Math.min(1, occupant.held / holdNeed(state.upgrades, step)), holding: state.holding === station, perfectFrom: FUN.perfectFrom };
  }
  const options = step === 'trim'
    ? SALON.styles.map((value) => ({ value, icon: STYLE_ICON[value] }))
    : unlockedServices(state.upgrades).accessories.map((value) => ({ value, icon: ACCESSORY_ICON[value] }));
  return { kind: 'choose', customerId: occupant.id, step: step as 'trim' | 'accessory', options };
}

export const UPGRADE_ICONS: Record<UpgradeLine, IconName[]> = {
  speed: ['salon-bath', 'salon-dryer', 'salon-bath', 'salon-stopwatch'],
  service: ['scissors', 'salon-bow', 'salon-scarf', 'salon-spa'],
  waiting: ['salon-bench', 'salon-tip-jar', 'salon-bench', 'salon-good'],
};

export type UpgradeView = { level: number; state: 'owned' | 'buy' | 'locked'; cost: number; affordable: boolean; lockedReason?: 'previous' | 'day'; minDay: number };

/** 后台某条升级线的四级状态：已买、可买（钱够不够）、未开放（要先买上一级，或天数不够）。 */
export function upgradeViews(upgrades: Upgrades, line: UpgradeLine, nextDay: number, coins: number): UpgradeView[] {
  return UPGRADES[line].map((cfg, level) => {
    const owned = upgrades[line] > level;
    const current = upgrades[line] === level;
    const base = { level, cost: cfg.cost, minDay: cfg.minDay, affordable: coins >= cfg.cost };
    if (owned) return { ...base, state: 'owned' };
    if (!current) return { ...base, state: 'locked', lockedReason: 'previous' };
    if (nextDay < cfg.minDay) return { ...base, state: 'locked', lockedReason: 'day' };
    return { ...base, state: 'buy' };
  });
}

/** 今日目标条：三颗星的位置（占满额的比例）与当前进度；满额为当天基础价总和。 */
export function goalView(state: DayState) {
  const total = state.schedule.reduce((sum, a) => sum + baseTip(a.order), 0);
  const targets = starTargets(state);
  return {
    progress: total ? Math.min(1, state.tips / total) : 0,
    stars: targets.map((target) => ({ at: total ? target / total : 0, reached: state.tips >= target })),
  };
}

