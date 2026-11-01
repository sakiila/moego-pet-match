import { describe, expect, it } from 'vitest';
import { act, advanceTo, createDay } from '../engine/salon';
import { goalView, stationView, upgradeViews } from './salonView';

const day = (service = 0) => createDay({ day: 3, seed: 1, petIds: ['p'], upgrades: { speed: 0, service, waiting: 0 },
  schedule: [{ at: 0, petId: 'p', order: { steps: ['bath', 'dry', 'trim'], style: 'lion' } }] });

describe('美容台展示状态', () => {
  it('未解锁的工位为锁定；空工位在选中客人的下一站时可接收', () => {
    const s = advanceTo(day(0), 0).state;
    expect(stationView(s, 'trim', null)).toEqual({ kind: 'locked' });
    expect(stationView(s, 'bath', null)).toEqual({ kind: 'empty', target: false });
    expect(stationView(s, 'bath', s.customers[0].id)).toEqual({ kind: 'empty', target: true });
    expect(stationView(s, 'dry', s.customers[0].id)).toEqual({ kind: 'empty', target: false });
  });
  it('工位上的客人：当前步骤在本站为按住或选择，否则提示送往下一站', () => {
    let s = advanceTo(day(1), 0).state;
    const id = s.customers[0].id;
    s = (act(s, { kind: 'move', at: 0, customerId: id, station: 'bath' }) as { state: typeof s }).state;
    expect(stationView(s, 'bath', null)).toMatchObject({ kind: 'hold', step: 'bath', progress: 0, holding: false });
    s = (act(s, { kind: 'hold-start', at: 0, station: 'bath' }) as { state: typeof s }).state;
    s = advanceTo(s, 1_100).state;
    expect(stationView(s, 'bath', null)).toMatchObject({ kind: 'hold', progress: 0.5, holding: true });
    s = advanceTo(s, 2_200).state;
    expect(stationView(s, 'bath', null)).toEqual({ kind: 'move', customerId: id, next: 'dry' });
  });
  it('洗澡池被泡泡盖住时不能接客；今日目标条给出三颗星的位置', () => {
    const s = advanceTo(createDay({ day: 3, seed: 1, petIds: ['p'], upgrades: { speed: 0, service: 0, waiting: 0 },
      schedule: [{ at: 0, petId: 'p', order: { steps: ['bath', 'dry'] } }], incidents: [{ at: 0, kind: 'bubbles' }] }), 0).state;
    expect(stationView(s, 'bath', s.customers[0].id)).toEqual({ kind: 'empty', target: false });
    expect(goalView(s)).toEqual({ progress: 0, stars: [0.4, 0.6, 0.8].map((at) => ({ at, reached: false })) });
  });
  it('后台升级线：已买、可买、钱不够、要先买上一级、天数不够', () => {
    const views = upgradeViews({ speed: 0, service: 1, waiting: 0 }, 'service', 3, 1000);
    expect(views.map((v) => [v.state, v.lockedReason ?? null, v.affordable])).toEqual([
      ['owned', null, true], ['locked', 'day', false], ['locked', 'previous', false], ['locked', 'previous', false],
    ]);
    expect(upgradeViews({ speed: 0, service: 0, waiting: 0 }, 'speed', 2, 100)[0]).toMatchObject({ state: 'buy', affordable: false });
  });
});
