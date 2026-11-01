import { describe, expect, it } from 'vitest';
import { HOLD_STEPS, SALON, SPEED_FACTOR, STEP_STATION } from '../config';
import { act, advanceTo, createDay, maxTips, summarize } from '../day';
import type { DayState, Station, Upgrades } from '../types';

/**
 * 简单自动玩家：每 300ms 看一次，先完成工位上的选择、再按住、再把排队的客人送到空工位。
 * 只用来检查规则闭环与数值大致可玩，不代表真人水平。
 */
function autoplay(start: DayState): DayState {
  let s = start;
  for (let t = 0; s.phase === 'open'; t += 300) {
    s = advanceTo(s, t).state;
    if (s.phase === 'closed') break;
    const tryAct = (action: Parameters<typeof act>[1]) => {
      const r = act(s, action);
      if (r.ok) s = r.state;
      return r.ok;
    };
    while (s.bubbles) tryAct({ kind: 'pop', at: t });
    // 进度过了完美区起点就松手。
    const held = s.holding ? s.customers.find((c) => c.id === s.stations[s.holding!]) : undefined;
    if (held && held.held >= SALON.holdMs[held.order.steps[held.done] as 'bath'] * SPEED_FACTOR[s.upgrades.speed] * 0.85) tryAct({ kind: 'hold-end', at: t });
    for (const c of [...s.customers]) {
      const step = c.order.steps[c.done];
      if (c.place.kind === 'station' && !HOLD_STEPS.has(step)) {
        tryAct({ kind: 'choose', at: t, station: c.place.station, option: step === 'trim' ? c.order.style! : c.order.accessory! });
      }
    }
    if (!s.holding) {
      const waiting = s.customers.find((c) => c.place.kind === 'station' && HOLD_STEPS.has(c.order.steps[c.done]));
      if (waiting && waiting.place.kind === 'station') tryAct({ kind: 'hold-start', at: t, station: waiting.place.station });
    }
    for (const c of [...s.customers].sort((a, b) => a.patienceLeft - b.patienceLeft)) {
      const current = s.customers.find((x) => x.id === c.id);
      if (!current) continue;
      const station: Station = STEP_STATION[current.order.steps[current.done]];
      if (current.place.kind === 'station' && current.place.station === station) continue;
      if (s.stations[station] === null) tryAct({ kind: 'move', at: t, customerId: current.id, station });
    }
  }
  return s;
}

const PETS = Array.from({ length: 12 }, (_, i) => `p${i}`);
const play = (day: number, upgrades: Upgrades, seed = 42) => {
  const start = createDay({ day, seed, petIds: PETS, upgrades });
  const end = autoplay(start);
  return { start, end, summary: summarize(end) };
};

describe('整天模拟', () => {
  it('第 1 天无升级：能正常打烊，大部分客人服务完成，收入不超过上限', () => {
    const { start, end, summary } = play(1, { speed: 0, service: 0, waiting: 0 });
    expect(end.phase).toBe('closed');
    expect(end.now).toBe(SALON.dayMs);
    expect(summary.tips).toBeLessThanOrEqual(maxTips(start));
    expect(summary.goodRate).toBeGreaterThan(0.7);
    expect(summary.tips).toBeGreaterThan(0);
  });
  it('第 15 天满级：单子更复杂、收入更高，依然不超过上限', () => {
    const early = play(1, { speed: 0, service: 0, waiting: 0 }).summary;
    const { start, summary } = play(15, { speed: 4, service: 4, waiting: 4 });
    expect(summary.tips).toBeLessThanOrEqual(maxTips(start));
    expect(summary.tips).toBeGreaterThan(early.tips);
    expect(summary.perfectCount).toBeGreaterThan(0);
    expect(summary.stars).toBe(3);
  });
  it('同一种子与同一套动作，结果完全可复现', () => {
    expect(play(6, { speed: 1, service: 2, waiting: 1 }, 9).summary).toEqual(play(6, { speed: 1, service: 2, waiting: 1 }, 9).summary);
  });
});
