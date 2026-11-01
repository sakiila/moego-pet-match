import { randomInt } from 'node:crypto';
import type pg from 'pg';
import { inTransaction, type Pool } from '../db/pool.ts';
import { canBuy, createDay, maxTips, summarize, type UpgradeLine, type Upgrades } from '../../../web/src/engine/salon/index.ts';
import type { SalonCloseResult, SalonDayReport, SalonProgress, SalonTicket } from '../../../web/src/api/salon.ts';
import { syncAchievements } from './achievements.ts';

/** 每天派来的客人数上限：名单内轮流到店，名单越大越容易遇到没见过的宠物。 */
export const SALON_PETS_PER_DAY = 12;
/** 派客权重与开店局一致：未收集 : 已收集 = 2 : 1；不派自家宠物。 */
const WEIGHT = { uncollected: 2, collected: 1 };

export class SalonError extends Error {
  constructor(readonly code: 'not_found' | 'invalid_result' | 'day_open' | 'max' | 'too-early' | 'coins' | 'not_ready', readonly status: 400 | 404 | 409) {
    super(code);
  }
}

type Db = Pool | pg.PoolClient;
const NONE: Upgrades = { speed: 0, service: 0, waiting: 0 };

async function lockProgress(client: pg.PoolClient, playerId: string) {
  await client.query('INSERT INTO pet_match.salon_progress (player_id) VALUES ($1) ON CONFLICT (player_id) DO NOTHING', [playerId]);
  return (await client.query('SELECT day, coins, upgrades FROM pet_match.salon_progress WHERE player_id = $1 FOR UPDATE', [playerId])).rows[0] as
    { day: number; coins: number; upgrades: Upgrades };
}

async function ticketFor(db: Db, row: pg.QueryResultRow): Promise<SalonTicket> {
  const names = await db.query('SELECT pet_id, name FROM pet_match.pets WHERE pet_id = ANY($1)', [row.pet_ids]);
  const nameOf = new Map<string, string>(names.rows.map((r) => [r.pet_id, r.name]));
  return {
    dayId: row.day_id, day: row.day, seed: Number(row.seed), upgrades: row.upgrades, regulars: row.regulars,
    pets: row.pet_ids.map((id: string) => ({ petId: id, name: nameOf.get(id) ?? id })),
  };
}

export async function loadProgress(db: Db, playerId: string): Promise<SalonProgress> {
  const progress = (await db.query('SELECT day, coins, upgrades FROM pet_match.salon_progress WHERE player_id = $1', [playerId])).rows[0];
  const day = progress?.day ?? 1;
  const open = (await db.query('SELECT * FROM pet_match.salon_days WHERE player_id = $1 AND day = $2 AND closed_at IS NULL', [playerId, day])).rows[0];
  return { day, coins: progress?.coins ?? 0, upgrades: progress?.upgrades ?? NONE, openDay: open ? await ticketFor(db, open) : null };
}

/** 无放回加权抽取当天客人名单。random 返回 [0, 1)。 */
export function pickCustomers(candidates: { petId: string; collected: boolean }[], count: number, random: () => number): string[] {
  const pool = [...candidates];
  const picked: string[] = [];
  while (picked.length < count && pool.length) {
    const weight = (c: { collected: boolean }) => (c.collected ? WEIGHT.collected : WEIGHT.uncollected);
    let r = random() * pool.reduce((sum, c) => sum + weight(c), 0);
    let index = pool.findIndex((c) => (r -= weight(c)) < 0);
    if (index < 0) index = pool.length - 1;
    picked.push(pool[index].petId);
    pool.splice(index, 1);
  }
  return picked;
}

/** 开门：当天已有凭证就原样返回（种子与名单不变），否则抽客人、生成种子并保存升级快照。 */
export function openDay(pool: Pool, playerId: string, random: () => number = () => randomInt(0, 2 ** 32) / 2 ** 32): Promise<SalonTicket> {
  return inTransaction(pool, async (client) => {
    const progress = await lockProgress(client, playerId);
    const existing = (await client.query('SELECT * FROM pet_match.salon_days WHERE player_id = $1 AND day = $2', [playerId, progress.day])).rows[0];
    if (existing) return ticketFor(client, existing);
    const { rows } = await client.query(
      `SELECT p.pet_id, c.pet_id IS NOT NULL AS collected FROM pet_match.pets p
       LEFT JOIN pet_match.collections c ON c.pet_id = p.pet_id AND c.player_id = $1
       WHERE p.status = 'published' AND p.owner_user_id IS DISTINCT FROM $1 ORDER BY p.pet_id`,
      [playerId],
    );
    const petIds = pickCustomers(rows.map((r) => ({ petId: r.pet_id, collected: r.collected })), SALON_PETS_PER_DAY, random);
    if (!petIds.length) throw new SalonError('not_ready', 409);
    const seed = Math.floor(random() * 2 ** 31);
    const paws = await client.query(
      'SELECT pet_id FROM pet_match.pet_paws WHERE player_id = $1 AND pet_id = ANY($2) AND message IS NOT NULL ORDER BY pet_id',
      [playerId, petIds],
    );
    const inserted = await client.query(
      'INSERT INTO pet_match.salon_days (player_id, day, seed, pet_ids, upgrades, regulars) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [playerId, progress.day, seed, petIds, progress.upgrades, paws.rows.map((r) => r.pet_id)],
    );
    return ticketFor(client, inserted.rows[0]);
  });
}

type DayTicket = { day: number; seed: number; petIds: string[]; upgrades: Upgrades; regulars: string[] };
const dayState = (t: DayTicket) => createDay({ day: t.day, seed: t.seed, petIds: t.petIds, upgrades: t.upgrades, regulars: t.regulars });

/** 校验日结是否可能发生：收入不超过当天理论上限，服务的宠物都来自当天名单，人数不超过到店人数。 */
export function checkReport(ticket: DayTicket, report: SalonDayReport): boolean {
  const state = dayState(ticket);
  const arrivals = state.schedule.length;
  const pets = new Set(report.servedPets);
  return report.tips <= maxTips(state)
    && pets.size === report.servedPets.length
    && report.servedPets.every((id) => ticket.petIds.includes(id))
    && report.servedCount >= pets.size
    && report.servedCount + report.leftCount <= arrivals
    && (report.servedCount > 0 || report.tips === 0);
}

/** 每日三星：按当天的目标与提交的小费由服务端重算星数与奖励，不信任客户端。 */
export function starsFor(ticket: DayTicket, tips: number): { stars: number; starBonus: number } {
  const { stars, starBonus } = summarize({ ...dayState(ticket), tips });
  return { stars, starBonus };
}

/** 打烊日结：校验后加小费与星级奖励、进入下一天、记入图鉴并同步收集称号。同一天重复提交返回首次结果。 */
export function closeDay(pool: Pool, playerId: string, dayId: string, report: SalonDayReport): Promise<SalonCloseResult> {
  return inTransaction(pool, async (client) => {
    const progress = await lockProgress(client, playerId);
    const row = (await client.query('SELECT * FROM pet_match.salon_days WHERE day_id = $1 AND player_id = $2 FOR UPDATE', [dayId, playerId])).rows[0];
    if (!row) throw new SalonError('not_found', 404);
    if (row.closed_at) {
      const saved = row.result as Omit<SalonCloseResult, 'progress'>;
      return { ...saved, progress: await loadProgress(client, playerId) };
    }
    const ticket: DayTicket = { day: row.day, seed: Number(row.seed), petIds: row.pet_ids, upgrades: row.upgrades, regulars: row.regulars };
    if (row.day !== progress.day || !checkReport(ticket, report)) throw new SalonError('invalid_result', 400);
    const { stars, starBonus } = starsFor(ticket, report.tips);
    await client.query(
      'UPDATE pet_match.salon_progress SET coins = coins + $2, day = day + 1, updated_at = now() WHERE player_id = $1',
      [playerId, report.tips + starBonus],
    );
    const inserted = await client.query(
      `INSERT INTO pet_match.collections (player_id, pet_id, first_salon_day_id)
       SELECT $1, p.pet_id, $3 FROM pet_match.pets p WHERE p.pet_id = ANY($2) AND p.status = 'published'
       ON CONFLICT (player_id, pet_id) DO NOTHING RETURNING pet_id`,
      [playerId, report.servedPets, dayId],
    );
    const ids: string[] = inserted.rows.map((r) => r.pet_id);
    const names = ids.length ? (await client.query('SELECT pet_id, name FROM pet_match.pets WHERE pet_id = ANY($1)', [ids])).rows : [];
    const newCollected = report.servedPets.filter((id) => ids.includes(id)).map((id) => ({ petId: id, name: names.find((r) => r.pet_id === id)?.name ?? id }));
    const unlockedTitles = ids.length ? await syncAchievements(client, playerId) : [];
    const result = { newCollected, unlockedTitles, stars, starBonus, report };
    await client.query('UPDATE pet_match.salon_days SET closed_at = now(), tips = $2, result = $3 WHERE day_id = $1', [dayId, report.tips, result]);
    return { newCollected, unlockedTitles, stars, starBonus, progress: await loadProgress(client, playerId) };
  });
}

/** 后台升级：当天已开门未日结时不能买（当天按开门时的快照营业）。 */
export function buyUpgrade(pool: Pool, playerId: string, line: UpgradeLine): Promise<SalonProgress> {
  return inTransaction(pool, async (client) => {
    const progress = await lockProgress(client, playerId);
    const open = await client.query('SELECT 1 FROM pet_match.salon_days WHERE player_id = $1 AND day = $2 AND closed_at IS NULL', [playerId, progress.day]);
    if (open.rowCount) throw new SalonError('day_open', 409);
    const check = canBuy(progress.upgrades, line, progress.day, progress.coins);
    if (!check.ok) throw new SalonError(check.reason, 409);
    await client.query(
      'UPDATE pet_match.salon_progress SET coins = coins - $2, upgrades = $3, updated_at = now() WHERE player_id = $1',
      [playerId, check.cost, { ...progress.upgrades, [line]: progress.upgrades[line] + 1 }],
    );
    return loadProgress(client, playerId);
  });
}
