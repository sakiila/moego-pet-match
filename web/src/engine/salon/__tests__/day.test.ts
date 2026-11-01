import { describe, expect, it } from 'vitest';
import { SALON, SEATS } from '../config';
import { act, advanceTo, baseTip, createDay, maxTips, summarize, tipFor } from '../day';
import type { Arrival, DayState, SalonAction, Upgrades } from '../types';

const NONE: Upgrades = { speed: 0, service: 0, waiting: 0 };
const PETS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const bathDry = (at: number, petId = 'p1'): Arrival => ({ at, petId, order: { steps: ['bath', 'dry'] } });

function day(schedule: Arrival[], upgrades: Upgrades = NONE, dayNo = 3) {
  return createDay({ day: dayNo, seed: 7, petIds: PETS, upgrades, schedule });
}
function run(state: DayState, action: SalonAction) {
  const result = act(state, action);
  if (!result.ok) throw new Error(`rejected: ${result.reason}`);
  return result.state;
}
/** 把第一位客人完整做完洗澡 + 吹干，返回结账时刻之后的状态。 */
function serveBathDry(state: DayState, customerId: number, t: number) {
  let s = run(state, { kind: 'move', at: t, customerId, station: 'bath' });
  s = run(s, { kind: 'hold-start', at: t, station: 'bath' });
  s = advanceTo(s, t + SALON.holdMs.bath).state;
  s = run(s, { kind: 'hold-end', at: t + SALON.holdMs.bath });
  const t2 = t + SALON.holdMs.bath;
  s = run(s, { kind: 'move', at: t2, customerId, station: 'dry' });
  s = run(s, { kind: 'hold-start', at: t2, station: 'dry' });
  s = advanceTo(s, t2 + SALON.holdMs.dry).state;
  return run(s, { kind: 'hold-end', at: t2 + SALON.holdMs.dry });
}

describe('开门：到店计划', () => {
  it('同一种子、天数与名单得到同一份计划；换种子不同', () => {
    const a = createDay({ day: 4, seed: 11, petIds: PETS, upgrades: NONE });
    const b = createDay({ day: 4, seed: 11, petIds: PETS, upgrades: NONE });
    const c = createDay({ day: 4, seed: 12, petIds: PETS, upgrades: NONE });
    expect(a.schedule).toEqual(b.schedule);
    expect(a.schedule).not.toEqual(c.schedule);
  });
  it('到店时刻递增且都在营业时间内，宠物只来自服务端名单', () => {
    const s = createDay({ day: 1, seed: 3, petIds: PETS, upgrades: NONE });
    expect(s.schedule.length).toBeGreaterThan(5);
    s.schedule.forEach((a, i) => {
      expect(a.at).toBeLessThan(SALON.dayMs);
      if (i) expect(a.at).toBeGreaterThan(s.schedule[i - 1].at);
      expect(PETS).toContain(a.petId);
    });
  });
  it('单子只包含已解锁的服务，顺序固定为洗澡、SPA、吹干、修剪、配饰', () => {
    const basic = createDay({ day: 9, seed: 5, petIds: PETS, upgrades: NONE });
    basic.schedule.forEach((a) => expect(a.order.steps).toEqual(['bath', 'dry']));
    const full = createDay({ day: 9, seed: 5, petIds: PETS, upgrades: { speed: 0, service: 4, waiting: 0 } });
    const order = ['bath', 'spa', 'dry', 'trim', 'accessory'];
    full.schedule.forEach((a) => {
      expect(a.order.steps.slice(0, 1)).toEqual(['bath']);
      expect(a.order.steps).toContain('dry');
      const idx = a.order.steps.map((x) => order.indexOf(x));
      expect([...idx].sort((x, y) => x - y)).toEqual(idx);
      expect(!!a.order.style).toBe(a.order.steps.includes('trim'));
      expect(!!a.order.accessory).toBe(a.order.steps.includes('accessory'));
    });
    expect(full.schedule.some((a) => a.order.steps.includes('trim'))).toBe(true);
  });
  it('只解锁蝴蝶结时配饰都是蝴蝶结', () => {
    const s = createDay({ day: 12, seed: 9, petIds: PETS, upgrades: { speed: 0, service: 2, waiting: 0 } });
    const accessories = s.schedule.flatMap((a) => (a.order.accessory ? [a.order.accessory] : []));
    expect(accessories.length).toBeGreaterThan(0);
    expect(new Set(accessories)).toEqual(new Set(['bow']));
  });
  it('天数越往后客人越多，第 15 天后封顶', () => {
    const count = (d: number) => createDay({ day: d, seed: 1, petIds: PETS, upgrades: NONE }).schedule.length;
    expect(count(10)).toBeGreaterThan(count(1));
    expect(count(30)).toBe(count(15));
  });
});

describe('座位与工位', () => {
  it('到店入座；座位满时客人直接离开', () => {
    let s = day([bathDry(100, 'p1'), bathDry(200, 'p2'), bathDry(300, 'p3')]);
    const { state, events } = advanceTo(s, 400);
    s = state;
    expect(SEATS[0]).toBe(2);
    expect(events.filter((e) => e.kind === 'arrive')).toHaveLength(2);
    expect(events).toContainEqual({ kind: 'turned-away', at: 300, petId: 'p3' });
    expect(s.left).toEqual([{ customerId: expect.any(Number), petId: 'p3', reason: 'no-seat' }]);
  });
  it('等候区升级加座位', () => {
    const { events } = advanceTo(day([bathDry(100), bathDry(200), bathDry(300)], { speed: 0, service: 0, waiting: 1 }), 400);
    expect(events.filter((e) => e.kind === 'arrive')).toHaveLength(3);
  });
  it('只能把客人移到下一步对应的空工位；移走后座位空出', () => {
    let s = advanceTo(day([bathDry(100, 'p1'), bathDry(200, 'p2')]), 300).state;
    const [first, second] = s.customers;
    expect(act(s, { kind: 'move', at: 300, customerId: first.id, station: 'dry' })).toMatchObject({ ok: false, reason: 'wrong-station' });
    s = run(s, { kind: 'move', at: 300, customerId: first.id, station: 'bath' });
    expect(s.seats.filter((x) => x !== null)).toEqual([second.id]);
    expect(act(s, { kind: 'move', at: 310, customerId: second.id, station: 'bath' })).toMatchObject({ ok: false, reason: 'station-busy' });
    expect(act(s, { kind: 'move', at: 310, customerId: 999, station: 'bath' })).toMatchObject({ ok: false, reason: 'no-customer' });
  });
  it('未解锁的工位不能使用', () => {
    const s = advanceTo(day([{ at: 100, petId: 'p1', order: { steps: ['bath', 'dry'] } }]), 200).state;
    expect(act(s, { kind: 'hold-start', at: 200, station: 'trim' })).toMatchObject({ ok: false });
  });
});

describe('按住与选择', () => {
  it('按住累计到时长才完成，中途松手保留进度', () => {
    let s = advanceTo(day([bathDry(0)]), 0).state;
    const id = s.customers[0].id;
    s = run(s, { kind: 'move', at: 0, customerId: id, station: 'bath' });
    s = run(s, { kind: 'hold-start', at: 0, station: 'bath' });
    s = run(s, { kind: 'hold-end', at: 1_000 });
    expect(s.customers[0]).toMatchObject({ done: 0, held: 1_000 });
    s = run(s, { kind: 'hold-start', at: 5_000, station: 'bath' });
    const { state, events } = advanceTo(s, 5_000 + SALON.holdMs.bath - 1_000);
    expect(events).toContainEqual({ kind: 'step-done', at: 5_000 + SALON.holdMs.bath - 1_000, customerId: id, step: 'bath' });
    expect(state.customers[0]).toMatchObject({ done: 1, held: 0 });
    expect(state.holding).toBeNull();
  });
  it('提速升级缩短按住时长', () => {
    let s = advanceTo(day([bathDry(0)], { speed: 2, service: 0, waiting: 0 }), 0).state;
    s = run(s, { kind: 'move', at: 0, customerId: s.customers[0].id, station: 'bath' });
    s = run(s, { kind: 'hold-start', at: 0, station: 'bath' });
    const { events } = advanceTo(s, Math.round(SALON.holdMs.bath * 0.72));
    expect(events.some((e) => e.kind === 'step-done')).toBe(true);
  });
  it('同一时刻只能按住一个工位；空工位不能按', () => {
    let s = advanceTo(day([bathDry(0)]), 0).state;
    expect(act(s, { kind: 'hold-start', at: 0, station: 'bath' })).toMatchObject({ ok: false, reason: 'station-empty' });
    s = run(s, { kind: 'move', at: 0, customerId: s.customers[0].id, station: 'bath' });
    s = run(s, { kind: 'hold-start', at: 0, station: 'bath' });
    expect(act(s, { kind: 'hold-start', at: 10, station: 'bath' })).toMatchObject({ ok: false, reason: 'already-holding' });
  });
  it('修剪选错记一次失误并留在原步骤，选对完成', () => {
    const order = { steps: ['bath', 'dry', 'trim'] as const, style: 'lion' as const };
    let s = advanceTo(day([{ at: 0, petId: 'p1', order: { ...order, steps: [...order.steps] } }], { speed: 0, service: 1, waiting: 0 }), 0).state;
    const id = s.customers[0].id;
    s = serveBathDry(s, id, 0);
    const t = SALON.holdMs.bath + SALON.holdMs.dry;
    s = run(s, { kind: 'move', at: t, customerId: id, station: 'trim' });
    let r = act(s, { kind: 'choose', at: t, station: 'trim', option: 'round' });
    if (!r.ok) throw new Error('rejected');
    expect(r.events).toContainEqual({ kind: 'mistake', at: t, customerId: id, step: 'trim' });
    expect(r.state.customers[0]).toMatchObject({ done: 2, mistakes: 1 });
    r = act(r.state, { kind: 'choose', at: t + 500, station: 'trim', option: 'lion' });
    if (!r.ok) throw new Error('rejected');
    expect(r.events.find((e) => e.kind === 'checkout')).toBeTruthy();
  });
  it('按住类工位不能选择，选择类工位不能按住', () => {
    let s = advanceTo(day([bathDry(0)]), 0).state;
    s = run(s, { kind: 'move', at: 0, customerId: s.customers[0].id, station: 'bath' });
    expect(act(s, { kind: 'choose', at: 0, station: 'bath', option: 'round' })).toMatchObject({ ok: false, reason: 'not-choice' });
  });
  it('动作时间不能早于当前时刻', () => {
    const s = advanceTo(day([bathDry(0)]), 1_000).state;
    expect(act(s, { kind: 'move', at: 500, customerId: s.customers[0].id, station: 'bath' })).toMatchObject({ ok: false, reason: 'time-travel' });
  });
});

describe('耐心、小费与结账', () => {
  it('完成最后一步自动结账，工位空出，小费按准确度与速度计算', () => {
    let s = advanceTo(day([bathDry(0)]), 0).state;
    const id = s.customers[0].id;
    s = serveBathDry(s, id, 0);
    expect(s.stations.dry).toBeNull();
    expect(s.customers).toHaveLength(0);
    expect(s.served).toHaveLength(1);
    expect(s.tips).toBe(s.served[0].tip);
    // 一直在被服务、没有等待：满耐心、无失误，拿满额。
    expect(s.served[0].tip).toBe(tipFor({ steps: ['bath', 'dry'] }, 0, 1, 1));
  });
  it('小费公式：满耐心无失误拿满额；失误与等待各自打折，最低到下限', () => {
    const order = { steps: ['bath', 'dry'] as ('bath' | 'dry')[] };
    expect(baseTip(order)).toBe(70);
    expect(tipFor(order, 0, 1000, 1000)).toBe(70);
    expect(tipFor(order, 1, 1000, 1000)).toBe(Math.round(70 * 0.75));
    expect(tipFor(order, 5, 1000, 1000)).toBe(Math.round(70 * 0.5));
    expect(tipFor(order, 0, 0, 1000)).toBe(Math.round(70 * 0.6));
  });
  it('耐心只在没被按住时流逝；耗尽时离开且不给小费，座位或工位空出', () => {
    let s = advanceTo(day([bathDry(0)]), 0).state;
    const id = s.customers[0].id;
    const patience = s.customers[0].patience;
    s = run(s, { kind: 'move', at: 0, customerId: id, station: 'bath' });
    s = run(s, { kind: 'hold-start', at: 0, station: 'bath' });
    s = run(s, { kind: 'hold-end', at: 1_000 });
    expect(s.customers[0].patienceLeft).toBe(patience);
    const { state, events } = advanceTo(s, 1_000 + patience);
    expect(events).toContainEqual({ kind: 'left', at: 1_000 + patience, customerId: id });
    expect(state.stations.bath).toBeNull();
    expect(state.left).toEqual([{ customerId: id, petId: 'p1', reason: 'impatient' }]);
    expect(state.tips).toBe(0);
  });
  it('等候区升级让耐心更长', () => {
    const base = advanceTo(day([bathDry(0)]), 0).state.customers[0].patience;
    const more = advanceTo(day([bathDry(0)], { speed: 0, service: 0, waiting: 2 }), 0).state.customers[0].patience;
    expect(more).toBe(Math.round(base * 1.25));
  });
});

describe('打烊与日结', () => {
  it('到营业时长打烊，未完成的客人离开、不计生气；之后不再接受动作', () => {
    // 第二位在打烊前 10 秒到店，打烊时还在排队。
    let s = advanceTo(day([bathDry(0, 'p1'), bathDry(SALON.dayMs - 10_000, 'p2')]), 1_000).state;
    s = serveBathDry(s, s.customers[0].id, 1_000);
    const { state, events } = advanceTo(s, SALON.dayMs + 5_000);
    expect(events.at(-1)).toEqual({ kind: 'close', at: SALON.dayMs });
    expect(state.phase).toBe('closed');
    expect(state.now).toBe(SALON.dayMs);
    expect(state.left.at(-1)).toMatchObject({ petId: 'p2', reason: 'closing' });
    expect(act(state, { kind: 'hold-end', at: SALON.dayMs })).toMatchObject({ ok: false, reason: 'closed' });
  });
  it('日结：收入、服务数、好评率、最快一单与去重的新宠物', () => {
    let s = advanceTo(day([bathDry(0, 'p1'), bathDry(100, 'p1'), bathDry(200, 'p2')]), 200).state;
    s = serveBathDry(s, s.customers[0].id, 200);
    const t = 200 + SALON.holdMs.bath + SALON.holdMs.dry;
    s = serveBathDry(s, s.customers[0].id, t);
    s = advanceTo(s, SALON.dayMs).state;
    const summary = summarize(s);
    expect(summary).toMatchObject({ day: 3, servedCount: 2, leftCount: 1, servedPets: ['p1'] });
    expect(summary.tips).toBe(s.tips);
    // 第三位到店时两个座位都有人，没座位离开也算没服务好。
    expect(summary.goodRate).toBeCloseTo(2 / 3);
    expect(summary.fastestMs).toBe(200 + SALON.holdMs.bath + SALON.holdMs.dry);
  });
  it('收入上限不低于当天所有客人的基础价之和（加成的细则见 fun.test）', () => {
    const s = createDay({ day: 8, seed: 21, petIds: PETS, upgrades: { speed: 4, service: 4, waiting: 4 } });
    expect(maxTips(s)).toBeGreaterThan(s.schedule.reduce((sum, a) => sum + baseTip(a.order), 0));
  });
});
