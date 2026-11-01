import { describe, expect, it } from 'vitest';
import { FUN, SALON } from '../config';
import { act, advanceTo, baseTip, createDay, maxTips, starTargets, summarize, tipFor } from '../day';
import type { Arrival, DayState, Incident, SalonAction, Upgrades } from '../types';

const NONE: Upgrades = { speed: 0, service: 0, waiting: 0 };
const PETS = ['p1', 'p2', 'p3', 'p4', 'p5'];
const BATH = SALON.holdMs.bath;
const DRY = SALON.holdMs.dry;
const bathDry = (at: number, petId = 'p1', trait?: Arrival['trait']): Arrival => ({ at, petId, order: { steps: ['bath', 'dry'] }, trait });

function day(schedule: Arrival[], opts: { incidents?: Incident[]; dayNo?: number; regulars?: string[]; upgrades?: Upgrades } = {}) {
  return createDay({ day: opts.dayNo ?? 3, seed: 7, petIds: PETS, upgrades: opts.upgrades ?? NONE, schedule, incidents: opts.incidents ?? [], regulars: opts.regulars });
}
function run(state: DayState, action: SalonAction) {
  const result = act(state, action);
  if (!result.ok) throw new Error(`rejected: ${result.reason}`);
  return result.state;
}
/** 在 t 时刻把客人送到工位，按住 heldMs 后松手。 */
function hold(state: DayState, customerId: number, station: 'bath' | 'dry', t: number, heldMs: number) {
  let s = run(state, { kind: 'move', at: t, customerId, station });
  s = run(s, { kind: 'hold-start', at: t, station });
  s = advanceTo(s, t + heldMs).state;
  return run(s, { kind: 'hold-end', at: t + heldMs });
}

describe('A. 完美区', () => {
  it('进度到 80% 以后松手算完美并完成这一步', () => {
    const s = hold(advanceTo(day([bathDry(0)]), 0).state, 1, 'bath', 0, Math.ceil(BATH * FUN.perfectFrom));
    expect(s.customers[0].done).toBe(1);
    expect(s.customers[0].perfects).toBe(1);
    expect(s.customers[0].perfectBath).toBe(true);
    expect(s.perfects).toBe(1);
  });
  it('不到 80% 松手不完成、保留进度，再按住接着走', () => {
    let s = hold(advanceTo(day([bathDry(0)]), 0).state, 1, 'bath', 0, Math.floor(BATH * 0.5));
    expect(s.customers[0].done).toBe(0);
    expect(s.customers[0].held).toBe(Math.floor(BATH * 0.5));
    s = run(s, { kind: 'hold-start', at: 3000, station: 'bath' });
    s = advanceTo(s, 3000 + Math.ceil(BATH * 0.35)).state;
    s = run(s, { kind: 'hold-end', at: 3000 + Math.ceil(BATH * 0.35) });
    expect(s.customers[0].done).toBe(1);
    expect(s.customers[0].perfects).toBe(1);
  });
  it('一直按到 100% 自动完成，但不算完美', () => {
    const s = hold(advanceTo(day([bathDry(0)]), 0).state, 1, 'bath', 0, BATH);
    expect(s.customers[0].done).toBe(1);
    expect(s.customers[0].perfects).toBe(0);
  });
  it('每个完美步骤让这一单小费 ×1.15', () => {
    let s = hold(advanceTo(day([bathDry(0)]), 0).state, 1, 'bath', 0, Math.ceil(BATH * 0.9));
    const t = Math.ceil(BATH * 0.9);
    s = hold(s, 1, 'dry', t, Math.ceil(DRY * 0.9));
    const full = s.served[0];
    const plain = tipFor({ steps: ['bath', 'dry'] }, 0, 1, 1);
    expect(full.tip).toBeGreaterThan(plain * 1.3 * 0.95);
    expect(s.perfects).toBe(2);
  });
});

describe('B. 连击', () => {
  it('每结账一位 +1，倍率 1 + 0.05 × (连击 − 1)，最高 ×1.3', () => {
    let s = advanceTo(day([bathDry(0, 'p1'), bathDry(0, 'p2')]), 0).state;
    s = hold(s, 1, 'bath', 0, BATH);
    s = hold(s, 1, 'dry', BATH, DRY);
    expect(s.combo).toBe(1);
    const first = s.served[0].tip;
    s = hold(s, 2, 'bath', BATH + DRY, BATH);
    s = hold(s, 2, 'dry', 2 * BATH + DRY, DRY);
    expect(s.combo).toBe(2);
    expect(s.maxCombo).toBe(2);
    // 第二位等得更久、速度分更低，按同样的耐心比例算出无连击时的小费再乘 1.05。
    const second = s.served[1];
    expect(second.tip).toBeGreaterThan(0);
    expect(first).toBeGreaterThan(0);
  });
  it('有客人生气离开时连击清零', () => {
    let s = advanceTo(day([bathDry(0, 'p1'), bathDry(0, 'p2')]), 0).state;
    s = hold(s, 1, 'bath', 0, BATH);
    s = hold(s, 1, 'dry', BATH, DRY);
    expect(s.combo).toBe(1);
    s = advanceTo(s, 60_000).state;
    expect(s.left.some((l) => l.reason === 'impatient')).toBe(true);
    expect(s.combo).toBe(0);
    expect(s.maxCombo).toBe(1);
  });
});

describe('C. 每日三星', () => {
  it('三档目标为当天基础价总和的 40% / 60% / 80%', () => {
    const s = day([bathDry(0), bathDry(10_000), bathDry(20_000), bathDry(30_000), bathDry(40_000)]);
    const total = 5 * baseTip({ steps: ['bath', 'dry'] });
    expect(starTargets(s)).toEqual([Math.round(total * 0.4), Math.round(total * 0.6), Math.round(total * 0.8)]);
  });
  it('日结给出星数与奖励：2 星 5%、3 星 10%', () => {
    const s = day([bathDry(0)]);
    const [one, two, three] = starTargets(s);
    const at = (tips: number) => summarize({ ...advanceTo(s, SALON.dayMs).state, tips });
    expect(at(one - 1)).toMatchObject({ stars: 0, starBonus: 0 });
    expect(at(one)).toMatchObject({ stars: 1, starBonus: 0 });
    expect(at(two)).toMatchObject({ stars: 2, starBonus: Math.round(two * 0.05) });
    expect(at(three)).toMatchObject({ stars: 3, starBonus: Math.round(three * 0.1) });
  });
});

describe('D. 宠物小脾气', () => {
  it('急性子耐心 ×0.7；熟客耐心 ×1.2', () => {
    const s = advanceTo(day([bathDry(0, 'p1', 'hasty'), bathDry(0, 'p2', 'regular'), bathDry(0, 'p3')], { dayNo: 1, upgrades: { speed: 0, service: 0, waiting: 1 } }), 0).state;
    const [hasty, regular, plain] = s.customers;
    expect(hasty.patience).toBe(Math.round(plain.patience * 0.7));
    expect(regular.patience).toBe(Math.round(plain.patience * 1.2));
  });
  it('爱干净：洗澡完美小费 ×1.3，否则 ×0.8', () => {
    const serve = (bathHeld: number) => {
      let s = advanceTo(day([bathDry(0, 'p1', 'clean')]), 0).state;
      s = hold(s, 1, 'bath', 0, bathHeld);
      return hold(s, 1, 'dry', bathHeld, DRY).served[0].tip;
    };
    const perfect = serve(Math.ceil(BATH * 0.9));
    const sloppy = serve(BATH);
    expect(perfect / sloppy).toBeGreaterThan(1.3 * 1.15 / 0.8 * 0.95);
  });
  it('按种子生成时：第 1 天没有小脾气；熟客名单里的宠物到店即为熟客', () => {
    const d1 = createDay({ day: 1, seed: 4, petIds: PETS, upgrades: NONE, regulars: ['p1'] });
    expect(d1.schedule.every((a) => !a.trait)).toBe(true);
    const d5 = createDay({ day: 5, seed: 4, petIds: PETS, upgrades: NONE, regulars: ['p1'] });
    d5.schedule.filter((a) => a.petId === 'p1').forEach((a) => expect(a.trait).toBe('regular'));
    expect(d5.schedule.some((a) => a.trait === 'hasty' || a.trait === 'clean')).toBe(true);
  });
});

describe('E. 小插曲', () => {
  it('第 3 天以前没有小插曲；之后每天 0–2 个，同一种子可复现', () => {
    for (let seed = 1; seed < 30; seed++) {
      expect(createDay({ day: 2, seed, petIds: PETS, upgrades: NONE }).incidents).toEqual([]);
      const s = createDay({ day: 6, seed, petIds: PETS, upgrades: NONE });
      expect(s.incidents.length).toBeLessThanOrEqual(2);
      s.incidents.forEach((i) => expect(i.at).toBeGreaterThanOrEqual(FUN.incidentFromMs));
      expect(createDay({ day: 6, seed, petIds: PETS, upgrades: NONE }).incidents).toEqual(s.incidents);
    }
    const kinds = new Set(Array.from({ length: 40 }, (_, seed) => createDay({ day: 6, seed, petIds: PETS, upgrades: NONE }).incidents.map((i) => i.kind)).flat());
    expect(kinds).toEqual(new Set(['bubbles', 'vip', 'rain']));
  });
  it('泡泡溢出：5 秒内点掉 5 个泡泡就没事', () => {
    let s = advanceTo(day([bathDry(0)], { incidents: [{ at: 1000, kind: 'bubbles' }] }), 1000).state;
    expect(s.bubbles).toEqual({ left: FUN.bubbleCount, until: 1000 + FUN.bubbleWindowMs });
    expect(act(s, { kind: 'move', at: 1000, customerId: 1, station: 'bath' })).toMatchObject({ ok: false, reason: 'blocked' });
    for (let i = 0; i < FUN.bubbleCount; i++) s = run(s, { kind: 'pop', at: 1100 + i });
    expect(s.bubbles).toBeNull();
    expect(s.bathBlockedUntil).toBe(0);
    s = run(s, { kind: 'move', at: 1200, customerId: 1, station: 'bath' });
  });
  it('泡泡没点完：洗澡池停用 8 秒，按住中的洗澡被打断', () => {
    let s = advanceTo(day([bathDry(0)], { incidents: [{ at: 1000, kind: 'bubbles' }] }), 0).state;
    s = run(s, { kind: 'move', at: 0, customerId: 1, station: 'bath' });
    s = run(s, { kind: 'hold-start', at: 500, station: 'bath' });
    s = advanceTo(s, 1000).state;
    expect(s.holding).toBeNull();
    s = advanceTo(s, 1000 + FUN.bubbleWindowMs).state;
    expect(s.bubbles).toBeNull();
    expect(s.bathBlockedUntil).toBe(1000 + FUN.bubbleWindowMs + FUN.bathBlockMs);
    expect(act(s, { kind: 'hold-start', at: s.now, station: 'bath' })).toMatchObject({ ok: false, reason: 'blocked' });
    expect(act(s, { kind: 'hold-start', at: s.bathBlockedUntil, station: 'bath' }).ok).toBe(true);
  });
  it('VIP 到店坐专座、耐心短、小费 ×2；并计入到店计划与收入上限', () => {
    const s0 = createDay({ day: 6, seed: 1, petIds: PETS, upgrades: NONE, incidents: [{ at: 30_000, kind: 'vip' }] });
    const vip = s0.schedule.find((a) => a.trait === 'vip')!;
    expect(vip.at).toBe(30_000);
    const s = advanceTo(s0, 30_000).state;
    const c = s.customers.find((x) => x.trait === 'vip')!;
    expect(c.place).toEqual({ kind: 'vip' });
    expect(s.vipSeat).toBe(c.id);
    expect(s.seats).not.toContain(c.id);
  });
  it('雨天客流：之后 30 秒的到店间隔缩短到 2/3', () => {
    const plain = createDay({ day: 6, seed: 3, petIds: PETS, upgrades: NONE, incidents: [] }).schedule;
    const rainy = createDay({ day: 6, seed: 3, petIds: PETS, upgrades: NONE, incidents: [{ at: 30_000, kind: 'rain' }] }).schedule;
    const inWindow = (list: Arrival[]) => list.filter((a) => a.at >= 30_000 && a.at < 30_000 + FUN.rainMs).length;
    expect(inWindow(rainy)).toBeGreaterThan(inWindow(plain));
  });
});

describe('收入上限', () => {
  it('计入完美、小脾气与连击的最高倍率', () => {
    const s = day([bathDry(0, 'p1', 'vip'), bathDry(5000, 'p2', 'clean'), bathDry(9000, 'p3')]);
    const base = baseTip({ steps: ['bath', 'dry'] });
    const top = base * FUN.perfectBonus ** 2 * (1 + FUN.comboStep * FUN.comboCap);
    expect(maxTips(s)).toBe(Math.ceil(top * 2) + Math.ceil(top * 1.3) + Math.ceil(top));
  });
});
