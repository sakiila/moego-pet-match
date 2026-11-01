import { UPGRADES } from './config';
import type { Accessory, UpgradeLine, Upgrades } from './types';

export type BuyCheck = { ok: true; cost: number } | { ok: false; reason: 'max' | 'too-early' | 'coins' };

/** 打烊后在后台购买下一级；nextDay 为即将开始的那一天。 */
export function canBuy(upgrades: Upgrades, line: UpgradeLine, nextDay: number, coins: number): BuyCheck {
  const level = UPGRADES[line][upgrades[line]];
  if (!level) return { ok: false, reason: 'max' };
  if (nextDay < level.minDay) return { ok: false, reason: 'too-early' };
  if (coins < level.cost) return { ok: false, reason: 'coins' };
  return { ok: true, cost: level.cost };
}

export function buy(upgrades: Upgrades, line: UpgradeLine): Upgrades {
  if (upgrades[line] >= UPGRADES[line].length) throw new Error(`${line} is already at max level`);
  return { ...upgrades, [line]: upgrades[line] + 1 };
}

/** 新服务线：L1 修剪、L2 蝴蝶结、L3 围巾、L4 SPA。 */
export function unlockedServices(upgrades: Upgrades): { trim: boolean; accessories: Accessory[]; spa: boolean } {
  const level = upgrades.service;
  return {
    trim: level >= 1,
    accessories: (['bow', 'scarf'] as Accessory[]).slice(0, Math.max(0, Math.min(2, level - 1))),
    spa: level >= 4,
  };
}
