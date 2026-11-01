import { useCallback, useEffect, useRef, useState } from 'react';
import { act, advanceTo, createDay, summarize, type DayState, type DaySummary, type SalonAction, type SalonEvent, type Station } from '../engine/salon';
import type { SalonTicket } from '../api/salon';

type Action = SalonAction extends infer A ? A extends { at: number } ? Omit<A, 'at'> : never : never;

/** 一条引擎事件的短暂动效：带上客人当时所在的位置，界面据此在工位或等候区播放。 */
export interface SalonFx {
  key: number;
  event: SalonEvent;
  petId?: string;
  station?: Station;
  /** 现实时间（performance.now），用于淡出。 */
  born: number;
}

/** 动效保留时长（毫秒，现实时间）。 */
export const FX_MS = 2_400;

function withPlace(event: SalonEvent, before: DayState, after: DayState, key: number, born: number): SalonFx {
  const id = 'customerId' in event ? event.customerId : undefined;
  const c = id === undefined ? undefined : before.customers.find((x) => x.id === id) ?? after.customers.find((x) => x.id === id);
  const place = event.kind === 'move' ? { kind: 'station' as const, station: event.station } : c?.place;
  return { key, event, born, petId: c?.petId, station: place?.kind === 'station' ? place.station : undefined };
}

/**
 * 一天的营业：按开门凭证生成同一份到店计划，用 requestAnimationFrame 推进游戏时钟；
 * 暂停或页面切到后台时时钟停走。打烊时回调一次日结。引擎事件转成短暂动效供界面播放。
 */
export function useSalonDay(ticket: SalonTicket, onClosed: (summary: DaySummary) => void) {
  const [state, setState] = useState<DayState>(() => createDay({
    day: ticket.day, seed: ticket.seed, petIds: ticket.pets.map((p) => p.petId), upgrades: ticket.upgrades, regulars: ticket.regulars ?? [],
  }));
  const [paused, setPaused] = useState(false);
  const [fx, setFx] = useState<SalonFx[]>([]);
  const live = useRef(state);
  const clock = useRef({ elapsed: 0, last: 0 });
  const closed = useRef(false);
  const fxKey = useRef(0);
  const finish = useRef(onClosed);
  finish.current = onClosed;

  const commit = useCallback((next: DayState, events: SalonEvent[]) => {
    const before = live.current;
    live.current = next;
    setState(next);
    const now = performance.now();
    if (events.length) setFx((list) => [...list.filter((f) => now - f.born < FX_MS), ...events.map((e) => withPlace(e, before, next, ++fxKey.current, now))]);
    else setFx((list) => (list.some((f) => now - f.born >= FX_MS) ? list.filter((f) => now - f.born < FX_MS) : list));
    if (next.phase === 'closed' && !closed.current) {
      closed.current = true;
      finish.current(summarize(next));
    }
  }, []);

  useEffect(() => {
    if (paused) return;
    let frame = 0;
    clock.current.last = performance.now();
    const tick = (now: number) => {
      clock.current.elapsed += now - clock.current.last;
      clock.current.last = now;
      if (live.current.phase === 'open') {
        const { state: next, events } = advanceTo(live.current, Math.round(clock.current.elapsed));
        commit(next, events);
      }
      if (live.current.phase === 'open') frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const hide = () => { if (document.visibilityState === 'hidden') setPaused(true); };
    document.addEventListener('visibilitychange', hide);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', hide); };
  }, [paused, commit]);

  /** 玩家动作按当前游戏时刻执行；被拒绝时不改变状态。 */
  const dispatch = useCallback((action: Action) => {
    if (paused) return false;
    const result = act(live.current, { ...action, at: Math.max(live.current.now, Math.round(clock.current.elapsed)) } as SalonAction);
    if (result.ok) commit(result.state, result.events);
    return result.ok;
  }, [paused, commit]);

  return { state, paused, setPaused, dispatch, fx };
}
