import { createRng, type Rng } from '../rng';
import { FUN, HOLD_STEPS, PATIENCE_FACTOR, SALON, SEATS, SPEED_FACTOR, STEP_STATION } from './config';
import { unlockedServices } from './economy';
import type { Accessory, Arrival, Customer, DayState, DaySummary, Incident, IncidentKind, Order, SalonAction, SalonEvent, Station, Step, Trait, Upgrades } from './types';

export interface CreateDayOptions {
  day: number;
  seed: number;
  /** 服务端当天派来的宠物，按顺序轮流到店。 */
  petIds: string[];
  upgrades: Upgrades;
  /** 熟客：玩家在爪印簿留过爪印的宠物（服务端下发）。 */
  regulars?: string[];
  /** 测试用：固定到店计划（未给小插曲时当天没有小插曲）。 */
  schedule?: Arrival[];
  /** 测试用：固定小插曲。 */
  incidents?: Incident[];
}

const capped = (day: number) => Math.min(Math.max(1, day), SALON.difficultyCapDay);
const chance = (rng: Rng, p: number) => rng.next() < p;

function makeOrder(rng: Rng, day: number, upgrades: Upgrades): Order {
  const unlocked = unlockedServices(upgrades);
  const steps: Step[] = ['bath'];
  const order: Order = { steps };
  if (unlocked.spa && chance(rng, Math.min(0.4, 0.1 + 0.03 * day))) steps.push('spa');
  steps.push('dry');
  if (unlocked.trim && chance(rng, Math.min(0.85, 0.35 + 0.05 * day))) {
    steps.push('trim');
    order.style = SALON.styles[rng.int(SALON.styles.length)];
  }
  if (unlocked.accessories.length && chance(rng, Math.min(0.7, 0.2 + 0.04 * day))) {
    steps.push('accessory');
    order.accessory = unlocked.accessories[rng.int(unlocked.accessories.length)];
  }
  return order;
}

/** 小插曲与小脾气各用独立的随机流，不打乱到店与单子的序列。 */
const incidentRng = (seed: number) => createRng((seed ^ 0x1c1d_e5a1) >>> 0);
const traitRng = (seed: number) => createRng((seed ^ 0x7a17_5eed) >>> 0);

/** 第 3 天起每天 0–2 个小插曲，种类不重复，分布在营业中段的不同时段。 */
function makeIncidents(day: number, seed: number): Incident[] {
  if (day < FUN.incidentFromDay) return [];
  const rng = incidentRng(seed);
  const count = rng.int(3);
  const kinds: IncidentKind[] = ['bubbles', 'vip', 'rain'];
  const span = FUN.incidentToMs - FUN.incidentFromMs;
  return Array.from({ length: count }, (_, i) => ({
    kind: kinds.splice(rng.int(kinds.length), 1)[0],
    at: Math.round(FUN.incidentFromMs + (span * (i + rng.next())) / count),
  }));
}

function makeTrait(rng: Rng, day: number, petId: string, regulars: string[]): Trait | undefined {
  if (day < FUN.traitFromDay) return undefined;
  const r = rng.next();
  if (regulars.includes(petId)) return 'regular';
  if (r < FUN.hastyChance) return 'hasty';
  if (r < FUN.hastyChance + FUN.cleanChance) return 'clean';
  return undefined;
}

/** 当天到店计划：间隔随天数缩短并带抖动（雨天时段再缩短），最后几秒不再接新客人；VIP 按小插曲时刻插入。 */
function makeSchedule(day: number, seed: number, petIds: string[], upgrades: Upgrades, incidents: Incident[], regulars: string[]): Arrival[] {
  const rng = createRng(seed);
  const traits = traitRng(seed);
  const d = capped(day);
  const interval = Math.max(SALON.arrivalMinMs, SALON.arrivalBaseMs - SALON.arrivalStepMs * (d - 1));
  const raining = (at: number) => incidents.some((i) => i.kind === 'rain' && at >= i.at && at < i.at + FUN.rainMs);
  const schedule: Arrival[] = [];
  for (let at = SALON.firstArrivalMs, i = 0; at < SALON.dayMs - 6_000; i++) {
    const petId = petIds[i % petIds.length];
    const trait = makeTrait(traits, day, petId, regulars);
    schedule.push({ at: Math.round(at), petId, order: makeOrder(rng, d, upgrades), ...(trait && { trait }) });
    at += interval * (raining(at) ? FUN.rainFactor : 1) * (1 + SALON.arrivalJitter * (2 * rng.next() - 1));
  }
  for (const incident of incidents) {
    if (incident.kind !== 'vip') continue;
    schedule.push({ at: incident.at, petId: petIds[traits.int(petIds.length)], order: makeOrder(traits, d, upgrades), trait: 'vip' });
  }
  return schedule.sort((a, b) => a.at - b.at);
}

export function createDay({ day, seed, petIds, upgrades, regulars = [], schedule, incidents }: CreateDayOptions): DayState {
  if (!petIds.length) throw new Error('A salon day needs at least one pet');
  const plan = incidents ?? (schedule ? [] : makeIncidents(day, seed));
  return {
    day,
    upgrades,
    schedule: schedule ?? makeSchedule(day, seed, petIds, upgrades, plan, regulars),
    nextArrival: 0,
    now: 0,
    customers: [],
    seats: Array.from({ length: SEATS[upgrades.waiting] }, () => null),
    vipSeat: null,
    stations: { bath: null, dry: null, trim: null, accessory: null },
    holding: null,
    nextId: 1,
    phase: 'open',
    tips: 0,
    incidents: [...plan].sort((a, b) => a.at - b.at),
    nextIncident: 0,
    bubbles: null,
    bathBlockedUntil: 0,
    combo: 0,
    maxCombo: 0,
    perfects: 0,
    regulars,
    served: [],
    left: [],
  };
}

export function baseTip(order: Order): number {
  return order.steps.reduce((sum, step) => sum + (step === 'accessory' ? SALON.accessoryPrice[order.accessory!] : SALON.price[step]), 0);
}

/** 小费 = 基础价 × 准确度 × 速度 × 加成；准确度按失误打折，速度按剩余耐心比例，加成为完美、小脾气与连击之积。 */
export function tipFor(order: Order, mistakes: number, patienceLeft: number, patience: number, bonus = 1): number {
  const accuracy = Math.max(SALON.minAccuracy, 1 - SALON.mistakePenalty * mistakes);
  const ratio = patience > 0 ? Math.min(1, Math.max(0, patienceLeft / patience)) : 0;
  const speed = SALON.speedFloor + (1 - SALON.speedFloor) * ratio;
  return Math.round(baseTip(order) * accuracy * speed * bonus);
}

const comboBonus = (combo: number) => 1 + FUN.comboStep * Math.min(Math.max(0, combo - 1), FUN.comboCap);
const traitPatience = (trait?: Trait) => (trait ? FUN.trait[trait].patience : 1);
function traitTip(c: Pick<Customer, 'trait' | 'perfectBath'>): number {
  if (c.trait === 'clean') return c.perfectBath ? FUN.trait.clean.tipPerfect : FUN.trait.clean.tipNotPerfect;
  return c.trait ? FUN.trait[c.trait].tip : 1;
}

/** 当天收入上限：每位客人都满额、全部完美、小脾气与连击取最高。服务端用来校验提交的收入。 */
export function maxTips(state: DayState): number {
  const comboMax = comboBonus(FUN.comboCap + 1);
  return state.schedule.reduce((sum, { order, trait }) => {
    const top = baseTip(order) * FUN.perfectBonus ** order.steps.filter((s) => HOLD_STEPS.has(s)).length * comboMax;
    return sum + Math.ceil(top * traitTip({ trait, perfectBath: true }));
  }, 0);
}

/** 每日三星的三档小费目标：当天基础价总和的固定比例。 */
export function starTargets(state: DayState): number[] {
  const total = state.schedule.reduce((sum, a) => sum + baseTip(a.order), 0);
  return FUN.starTargets.map((f) => Math.round(total * f));
}

const stationUnlocked = (upgrades: Upgrades, station: Station) =>
  station === 'trim' ? upgrades.service >= 1 : station === 'accessory' ? upgrades.service >= 2 : true;
const nextStep = (c: Customer): Step | undefined => c.order.steps[c.done];
const holdNeed = (state: DayState, step: Step) =>
  Math.round(SALON.holdMs[step as 'bath' | 'spa' | 'dry'] * SPEED_FACTOR[state.upgrades.speed]);
const bathBlocked = (state: DayState) => state.bubbles !== null || state.now < state.bathBlockedUntil;
const heldCustomer = (state: DayState) => (state.holding ? state.customers.find((c) => c.id === state.stations[state.holding!]) : undefined);

function clone(state: DayState): DayState {
  return structuredClone(state);
}

function free(state: DayState, c: Customer) {
  if (c.place.kind === 'seat') state.seats[c.place.index] = null;
  else if (c.place.kind === 'vip') state.vipSeat = null;
  else {
    if (state.holding === c.place.station) state.holding = null;
    state.stations[c.place.station] = null;
  }
}

function remove(state: DayState, c: Customer) {
  free(state, c);
  state.customers = state.customers.filter((x) => x.id !== c.id);
}

function completeStep(state: DayState, c: Customer, events: SalonEvent[]) {
  const step = nextStep(c)!;
  c.done += 1;
  c.held = 0;
  if (c.place.kind === 'station' && state.holding === c.place.station) state.holding = null;
  events.push({ kind: 'step-done', at: state.now, customerId: c.id, step });
  if (c.done < c.order.steps.length) return;
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const bonus = FUN.perfectBonus ** c.perfects * traitTip(c) * comboBonus(state.combo);
  const tip = tipFor(c.order, c.mistakes, c.patienceLeft, c.patience, bonus);
  state.tips += tip;
  state.served.push({ customerId: c.id, petId: c.petId, tip, durationMs: state.now - c.arriveAt });
  remove(state, c);
  events.push({ kind: 'checkout', at: state.now, customerId: c.id, tip, combo: state.combo });
}

function fireIncident(state: DayState, incident: Incident, events: SalonEvent[]) {
  state.nextIncident += 1;
  if (incident.kind === 'bubbles') {
    state.bubbles = { left: FUN.bubbleCount, until: state.now + FUN.bubbleWindowMs };
    if (state.holding === 'bath') state.holding = null;
  }
  events.push({ kind: 'incident', at: state.now, incident: incident.kind });
}

function elapse(state: DayState, to: number) {
  const dt = to - state.now;
  if (dt <= 0) return;
  const held = heldCustomer(state);
  for (const c of state.customers) {
    if (c === held) c.held += dt;
    else c.patienceLeft -= dt;
  }
  state.now = to;
}

/** 把状态推进到 t（不超过打烊时刻），按时间顺序处理完成、离开与到店。原状态不变。 */
export function advanceTo(input: DayState, t: number): { state: DayState; events: SalonEvent[] } {
  const state = clone(input);
  const events: SalonEvent[] = [];
  if (state.phase === 'closed') return { state, events };
  const target = Math.min(t, SALON.dayMs);
  for (;;) {
    // 同一时刻的优先级：按住完成（对玩家有利）→ 耐心耗尽 → 泡泡到时 → 小插曲 → 新客人到店（先空出座位）。
    const candidates: { at: number; rank: number; run: () => void }[] = [];
    const held = heldCustomer(state);
    if (held) {
      const at = state.now + holdNeed(state, nextStep(held)!) - held.held;
      candidates.push({ at, rank: 0, run: () => completeStep(state, held, events) });
    }
    for (const c of state.customers) {
      if (c === held) continue;
      candidates.push({ at: state.now + c.patienceLeft, rank: 1, run: () => {
        state.left.push({ customerId: c.id, petId: c.petId, reason: 'impatient' });
        state.combo = 0;
        remove(state, c);
        events.push({ kind: 'left', at: state.now, customerId: c.id });
      } });
    }
    const bubbles = state.bubbles;
    if (bubbles) {
      candidates.push({ at: bubbles.until, rank: 2, run: () => {
        state.bubbles = null;
        state.bathBlockedUntil = state.now + FUN.bathBlockMs;
        events.push({ kind: 'bath-blocked', at: state.now, until: state.bathBlockedUntil });
      } });
    }
    const incident = state.incidents[state.nextIncident];
    if (incident) candidates.push({ at: Math.max(incident.at, state.now), rank: 3, run: () => fireIncident(state, incident, events) });
    const arrival = state.schedule[state.nextArrival];
    if (arrival) {
      candidates.push({ at: Math.max(arrival.at, state.now), rank: 4, run: () => {
        state.nextArrival += 1;
        const id = state.nextId++;
        const vip = arrival.trait === 'vip';
        const seat = vip ? (state.vipSeat === null ? 0 : -1) : state.seats.indexOf(null);
        if (seat < 0) {
          state.left.push({ customerId: id, petId: arrival.petId, reason: 'no-seat' });
          state.combo = 0;
          events.push({ kind: 'turned-away', at: state.now, petId: arrival.petId });
          return;
        }
        const patience = Math.round(
          Math.max(SALON.patienceMinMs, SALON.patienceBaseMs - SALON.patienceStepMs * (capped(state.day) - 1))
            * PATIENCE_FACTOR[state.upgrades.waiting] * traitPatience(arrival.trait),
        );
        if (vip) state.vipSeat = id;
        else state.seats[seat] = id;
        state.customers.push({
          id, petId: arrival.petId, arriveAt: state.now, order: arrival.order, done: 0, mistakes: 0, patience, patienceLeft: patience, held: 0,
          place: vip ? { kind: 'vip' } : { kind: 'seat', index: seat }, ...(arrival.trait && { trait: arrival.trait }), perfects: 0, perfectBath: false,
        });
        events.push({ kind: 'arrive', at: state.now, customerId: id, seat: vip ? 'vip' : seat });
      } });
    }
    const next = candidates.filter((c) => c.at <= target).sort((a, b) => a.at - b.at || a.rank - b.rank)[0];
    if (!next) break;
    elapse(state, next.at);
    next.run();
  }
  elapse(state, target);
  if (target === SALON.dayMs) {
    for (const c of [...state.customers]) {
      state.left.push({ customerId: c.id, petId: c.petId, reason: 'closing' });
      remove(state, c);
    }
    state.holding = null;
    state.bubbles = null;
    state.phase = 'closed';
    events.push({ kind: 'close', at: SALON.dayMs });
  }
  return { state, events };
}

export type ActResult =
  | { ok: true; state: DayState; events: SalonEvent[] }
  | { ok: false; state: DayState; reason: 'closed' | 'time-travel' | 'no-customer' | 'locked' | 'wrong-station' | 'station-busy' | 'station-empty' | 'already-holding' | 'not-hold' | 'not-choice' | 'blocked' | 'no-bubbles' };

/** 玩家动作：先把时间推进到动作时刻，再应用动作。被拒绝时返回推进前的原状态。 */
export function act(input: DayState, action: SalonAction): ActResult {
  const reject = (reason: Extract<ActResult, { ok: false }>['reason']): ActResult => ({ ok: false, state: input, reason });
  if (input.phase === 'closed') return reject('closed');
  if (action.at < input.now) return reject('time-travel');
  const { state, events } = advanceTo(input, action.at);
  if (state.phase === 'closed') return { ok: false, state: input, reason: 'closed' };
  const at = (station: Station) => state.customers.find((c) => c.id === state.stations[station]);

  if (action.kind === 'hold-end') {
    // 进度进入完美区后松手：完美完成这一步；不到完美区松手只停下，保留进度。
    const c = heldCustomer(state);
    state.holding = null;
    if (c) {
      const step = nextStep(c)!;
      if (c.held >= holdNeed(state, step) * FUN.perfectFrom) {
        c.perfects += 1;
        state.perfects += 1;
        if (step === 'bath') c.perfectBath = true;
        events.push({ kind: 'perfect', at: state.now, customerId: c.id, step });
        completeStep(state, c, events);
      }
    }
    return { ok: true, state, events };
  }
  if (action.kind === 'pop') {
    if (!state.bubbles) return reject('no-bubbles');
    state.bubbles.left -= 1;
    if (state.bubbles.left <= 0) {
      state.bubbles = null;
      events.push({ kind: 'bubbles-cleared', at: state.now });
    }
    return { ok: true, state, events };
  }
  if (!stationUnlocked(state.upgrades, action.station)) return reject('locked');
  if (action.station === 'bath' && action.kind !== 'choose' && bathBlocked(state)) return reject('blocked');

  if (action.kind === 'move') {
    const c = state.customers.find((x) => x.id === action.customerId);
    if (!c) return reject('no-customer');
    const step = nextStep(c)!;
    if (STEP_STATION[step] !== action.station) return reject('wrong-station');
    const occupant = state.stations[action.station];
    if (occupant !== null && occupant !== c.id) return reject('station-busy');
    free(state, c);
    state.stations[action.station] = c.id;
    c.place = { kind: 'station', station: action.station };
    events.push({ kind: 'move', at: state.now, customerId: c.id, station: action.station });
    return { ok: true, state, events };
  }

  const c = at(action.station);
  if (!c) return reject('station-empty');
  const step = nextStep(c)!;
  if (action.kind === 'hold-start') {
    if (state.holding) return reject('already-holding');
    if (!HOLD_STEPS.has(step) || STEP_STATION[step] !== action.station) return reject('not-hold');
    state.holding = action.station;
    return { ok: true, state, events };
  }
  if (HOLD_STEPS.has(step) || STEP_STATION[step] !== action.station) return reject('not-choice');
  const wanted: string | undefined = step === 'trim' ? c.order.style : (c.order.accessory as Accessory | undefined);
  if (action.option !== wanted) {
    c.mistakes += 1;
    events.push({ kind: 'mistake', at: state.now, customerId: c.id, step });
    return { ok: true, state, events };
  }
  completeStep(state, c, events);
  return { ok: true, state, events };
}

export function summarize(state: DayState): DaySummary {
  const unhappy = state.left.filter((l) => l.reason !== 'closing').length;
  const servedCount = state.served.length;
  const stars = starTargets(state).filter((target) => state.tips >= target).length;
  return {
    day: state.day,
    tips: state.tips,
    servedCount,
    leftCount: unhappy,
    goodRate: servedCount + unhappy ? servedCount / (servedCount + unhappy) : 1,
    fastestMs: servedCount ? Math.min(...state.served.map((s) => s.durationMs)) : null,
    servedPets: [...new Set(state.served.map((s) => s.petId))],
    perfectCount: state.perfects,
    maxCombo: state.maxCombo,
    stars,
    starBonus: Math.round(state.tips * FUN.starBonus[stars]),
  };
}
