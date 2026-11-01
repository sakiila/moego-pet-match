import { describe, expect, it } from 'vitest';
import { UPGRADES } from '../config';
import { buy, canBuy, unlockedServices } from '../economy';
import type { Upgrades } from '../types';

const NONE: Upgrades = { speed: 0, service: 0, waiting: 0 };

describe('后台升级', () => {
  it('价格与开放天数来自数值表；钱不够、太早、已满级分别拒绝', () => {
    expect(canBuy(NONE, 'service', 2, 900)).toEqual({ ok: true, cost: UPGRADES.service[0].cost });
    expect(canBuy(NONE, 'service', 2, 899)).toEqual({ ok: false, reason: 'coins' });
    expect(canBuy(NONE, 'service', 1, 99_999)).toEqual({ ok: false, reason: 'too-early' });
    expect(canBuy({ ...NONE, service: 4 }, 'service', 30, 99_999)).toEqual({ ok: false, reason: 'max' });
  });
  it('购买只升一级，不改其他升级线', () => {
    expect(buy(NONE, 'speed')).toEqual({ speed: 1, service: 0, waiting: 0 });
    expect(() => buy({ ...NONE, speed: 4 }, 'speed')).toThrow();
  });
  it('新服务逐级解锁：修剪 → 蝴蝶结 → 围巾 → SPA', () => {
    expect(unlockedServices(NONE)).toEqual({ trim: false, accessories: [], spa: false });
    expect(unlockedServices({ ...NONE, service: 1 })).toEqual({ trim: true, accessories: [], spa: false });
    expect(unlockedServices({ ...NONE, service: 2 })).toEqual({ trim: true, accessories: ['bow'], spa: false });
    expect(unlockedServices({ ...NONE, service: 3 })).toEqual({ trim: true, accessories: ['bow', 'scarf'], spa: false });
    expect(unlockedServices({ ...NONE, service: 4 })).toEqual({ trim: true, accessories: ['bow', 'scarf'], spa: true });
  });
});
