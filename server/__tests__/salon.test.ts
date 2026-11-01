import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createSession } from '../src/services/auth.ts';
import { checkReport, pickCustomers, SALON_PETS_PER_DAY, starsFor } from '../src/services/salon.ts';
import { createDay, maxTips, starTargets } from '../../web/src/engine/salon/index.ts';
import type { SalonTicket } from '../../web/src/api/salon.ts';
import { freshDatabase } from './helpers.ts';

let ctx: Awaited<ReturnType<typeof freshDatabase>>;
let app: ReturnType<typeof buildApp>;
const player = 'U_TEST_ZHANG', other = 'U_TEST_ALICE';
const cookies: Record<string, string> = {};
const headers = (who: string) => ({ cookie: `pet_match_session=${cookies[who]}` });
const get = (who = player) => app.inject({ url: `/api/salon?playerId=${who}`, headers: headers(who) });
const open = (who = player) => app.inject({ method: 'POST', url: '/api/salon/days', payload: { playerId: who }, headers: headers(who) });
const close = (ticket: SalonTicket, report: object, who = player) =>
  app.inject({ method: 'POST', url: `/api/salon/days/${ticket.dayId}/close`, payload: { playerId: who, ...report }, headers: headers(who) });
const upgrade = (line: string, who = player) => app.inject({ method: 'POST', url: '/api/salon/upgrades', payload: { playerId: who, line }, headers: headers(who) });
const dayOf = (t: SalonTicket) => createDay({ day: t.day, seed: t.seed, petIds: t.pets.map((p) => p.petId), upgrades: t.upgrades, regulars: t.regulars });
const ceiling = (t: SalonTicket) => maxTips(dayOf(t));

beforeAll(async () => {
  ctx = await freshDatabase(false);
  app = buildApp({ pool: ctx.pool, social: { publicOrigin: 'http://localhost', adminIds: [], startWorker: false, community: { mode: 'preview', previewIds: [player, other] } } });
  for (const who of [player, other, 'U_TEST_BOB']) cookies[who] = await createSession(ctx.pool, who);
});
afterAll(async () => { await app.close(); await ctx.app.close(); await ctx.pool.end(); });
beforeEach(async () => {
  await ctx.pool.query('DELETE FROM pet_match.collections WHERE first_salon_day_id IS NOT NULL');
  await ctx.pool.query('DELETE FROM pet_match.salon_days');
  await ctx.pool.query('DELETE FROM pet_match.salon_progress');
  await ctx.pool.query('DELETE FROM pet_match.pet_paws WHERE player_id = $1', [player]);
});

describe('美容台：权限', () => {
  it('需要登录本人；开关外与接口不存在一致', async () => {
    expect((await app.inject(`/api/salon?playerId=${player}`)).statusCode).toBe(401);
    expect((await app.inject({ url: `/api/salon?playerId=${player}`, headers: headers(other) })).statusCode).toBe(403);
    expect((await get('U_TEST_BOB')).statusCode).toBe(404);
  });
});

describe('美容台：开门', () => {
  it('新玩家从第 1 天开始、没有小费与升级', async () => {
    expect((await get()).json()).toEqual({ day: 1, coins: 0, upgrades: { speed: 0, service: 0, waiting: 0 }, openDay: null });
  });
  it('开门派来上架的非自家宠物；同一天重复开门返回同一张凭证', async () => {
    const first = (await open()).json() as SalonTicket;
    expect(first.day).toBe(1);
    expect(first.pets.length).toBeGreaterThan(0);
    expect(first.pets.length).toBeLessThanOrEqual(SALON_PETS_PER_DAY);
    const published = (await ctx.pool.query("SELECT pet_id, owner_user_id FROM pet_match.pets WHERE status='published'")).rows;
    for (const p of first.pets) {
      const row = published.find((r) => r.pet_id === p.petId);
      expect(row).toBeTruthy();
      expect(row.owner_user_id).not.toBe(player);
    }
    expect((await open()).json()).toEqual(first);
    expect((await get()).json().openDay).toEqual(first);
  });
  it('熟客：开门时留过爪印（未撤回）的当天客人随凭证下发', async () => {
    await ctx.pool.query(
      `INSERT INTO pet_match.pet_paws (pet_id, player_id, message)
       SELECT pet_id, $1, CASE WHEN row_number() OVER (ORDER BY pet_id) % 2 = 0 THEN NULL ELSE 'cute' END
       FROM pet_match.pets WHERE status = 'published' AND owner_user_id IS DISTINCT FROM $1`,
      [player],
    );
    const ticket = (await open()).json() as SalonTicket;
    const live = new Set((await ctx.pool.query('SELECT pet_id FROM pet_match.pet_paws WHERE player_id = $1 AND message IS NOT NULL', [player])).rows.map((r) => r.pet_id));
    expect(ticket.regulars).toEqual(ticket.pets.map((p) => p.petId).filter((id) => live.has(id)).sort());
    expect(ticket.regulars.length).toBeGreaterThan(0);
  });
  it('派客偏向未收集：权重 2 : 1，无放回', () => {
    const picks = pickCustomers([{ petId: 'a', collected: true }, { petId: 'b', collected: false }], 1, () => 0.5);
    expect(picks).toEqual(['b']);
    expect(pickCustomers([{ petId: 'a', collected: false }, { petId: 'b', collected: false }], 5, () => 0)).toEqual(['a', 'b']);
  });
});

describe('美容台：日结', () => {
  it('已结算的天数、小费和升级可在另一个会话与新服务实例恢复', async () => {
    const ticket = (await open()).json() as SalonTicket;
    await close(ticket, { tips: 120, servedCount: 2, leftCount: 0, servedPets: ticket.pets.slice(0, 2).map(p => p.petId) });
    // 测试余额让此用例同时覆盖一次真实升级写入。
    await ctx.pool.query('UPDATE pet_match.salon_progress SET coins=5000 WHERE player_id=$1', [player]);
    const bought = await upgrade('speed');
    expect(bought.statusCode).toBe(200);
    const saved = bought.json();
    expect(saved.day).toBe(2); expect(saved.upgrades.speed).toBe(1);
    const second = buildApp({ pool: ctx.pool, social: { publicOrigin: 'http://localhost', adminIds: [], startWorker: false, community: { mode: 'on', previewIds: [] } } });
    try {
      const token = await createSession(ctx.pool, player);
      const loaded = await second.inject({ url: `/api/salon?playerId=${player}`, headers: { cookie: `pet_match_session=${token}` } });
      expect(loaded.statusCode).toBe(200); expect(loaded.json()).toEqual(saved);
      expect((await get(other)).json()).toMatchObject({ day: 1, coins: 0 });
    } finally { await second.close(); }
  });
  it('合法日结：加小费、进入下一天、服务过的宠物记入图鉴；重试返回首次结果', async () => {
    const ticket = (await open()).json() as SalonTicket;
    const served = ticket.pets.slice(0, 2).map((p) => p.petId);
    const report = { tips: 120, servedCount: 2, leftCount: 0, servedPets: served };
    const result = await close(ticket, report);
    expect(result.statusCode).toBe(200);
    expect(result.json()).toMatchObject({ progress: { day: 2, coins: 120, openDay: null } });
    const collected = (await ctx.pool.query('SELECT pet_id, first_game_id, first_salon_day_id FROM pet_match.collections WHERE player_id=$1 AND first_salon_day_id IS NOT NULL', [player])).rows;
    expect(collected.map((r) => r.pet_id).sort()).toEqual([...served].sort());
    expect(collected.every((r) => r.first_game_id === null && r.first_salon_day_id === ticket.dayId)).toBe(true);
    expect(result.json().newCollected.map((p: { petId: string }) => p.petId).sort()).toEqual([...served].sort());
    const again = await close(ticket, { ...report, tips: 1 });
    expect(again.json()).toMatchObject({ progress: { day: 2, coins: 120 }, newCollected: result.json().newCollected });
    const next = (await open()).json() as SalonTicket;
    expect(next.day).toBe(2);
    expect(next.dayId).not.toBe(ticket.dayId);
  });
  it('已收集过的宠物不重复记入，也不改原来源', async () => {
    const ticket = (await open()).json() as SalonTicket;
    const pet = ticket.pets[0].petId;
    const game = (await ctx.pool.query(`INSERT INTO pet_match.games(player_id,mode,rules_version,seed,lineup) VALUES($1,'normal',1,1,'{}') RETURNING game_id`, [player])).rows[0].game_id;
    await ctx.pool.query('INSERT INTO pet_match.collections(player_id,pet_id,first_game_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [player, pet, game]);
    const result = await close(ticket, { tips: 10, servedCount: 1, leftCount: 0, servedPets: [pet] });
    expect(result.json().newCollected).toEqual([]);
    const row = (await ctx.pool.query('SELECT first_game_id FROM pet_match.collections WHERE player_id=$1 AND pet_id=$2', [player, pet])).rows[0];
    expect(row.first_game_id).toBe(game);
    await ctx.pool.query('DELETE FROM pet_match.collections WHERE first_game_id=$1', [game]);
  });
  it('收入超过当天上限、宠物不在名单、人数不合理时拒绝，进度不变', async () => {
    const ticket = (await open()).json() as SalonTicket;
    const max = ceiling(ticket);
    const bad = [
      { tips: max + 1, servedCount: 1, leftCount: 0, servedPets: [] },
      { tips: 10, servedCount: 1, leftCount: 0, servedPets: ['pet_not_today'] },
      { tips: 10, servedCount: 1, leftCount: 0, servedPets: [ticket.pets[0].petId, ticket.pets[0].petId] },
      { tips: 10, servedCount: 0, leftCount: 0, servedPets: [] },
      { tips: 0, servedCount: 500, leftCount: 500, servedPets: [] },
    ];
    for (const report of bad) {
      const r = await close(ticket, report);
      expect(r.statusCode, JSON.stringify(report)).toBe(400);
    }
    expect((await get()).json()).toMatchObject({ day: 1, coins: 0, openDay: { dayId: ticket.dayId } });
    expect((await close(ticket, { tips: max, servedCount: 1, leftCount: 0, servedPets: [] })).statusCode).toBe(200);
  });
  it('每日三星：服务端按当天目标重算星数，奖励计入余额', async () => {
    const ticket = (await open()).json() as SalonTicket;
    const [, , three] = starTargets(dayOf(ticket));
    const result = await close(ticket, { tips: three, servedCount: 1, leftCount: 0, servedPets: [ticket.pets[0].petId] });
    const bonus = Math.round(three * 0.1);
    expect(result.json()).toMatchObject({ stars: 3, starBonus: bonus, progress: { coins: three + bonus } });
    expect((await close(ticket, { tips: three, servedCount: 1, leftCount: 0, servedPets: [] })).json()).toMatchObject({ stars: 3, starBonus: bonus });
  });
  it('不能结算别人的凭证', async () => {
    const ticket = (await open()).json() as SalonTicket;
    expect((await close(ticket, { tips: 0, servedCount: 0, leftCount: 0, servedPets: [] }, other)).statusCode).toBe(404);
  });
  it('校验函数与引擎上限一致', () => {
    const t = { day: 3, seed: 99, petIds: ['a', 'b'], upgrades: { speed: 0, service: 1, waiting: 0 }, regulars: ['a'] };
    const max = maxTips(createDay(t));
    expect(checkReport(t, { tips: max, servedCount: 2, leftCount: 0, servedPets: ['a'] })).toBe(true);
    expect(checkReport(t, { tips: max + 1, servedCount: 2, leftCount: 0, servedPets: ['a'] })).toBe(false);
    expect(starsFor(t, 0)).toEqual({ stars: 0, starBonus: 0 });
  });
});

describe('美容台：后台升级', () => {
  it('第 1 天还不能买；钱不够拒绝；买到后扣小费并升一级', async () => {
    expect((await upgrade('service')).json()).toEqual({ error: 'too-early' });
    await ctx.pool.query("INSERT INTO pet_match.salon_progress(player_id, day, coins) VALUES($1, 2, 500)", [player]);
    expect((await upgrade('service')).json()).toEqual({ error: 'coins' });
    await ctx.pool.query('UPDATE pet_match.salon_progress SET coins = 1000 WHERE player_id = $1', [player]);
    expect((await upgrade('service')).json()).toMatchObject({ coins: 100, upgrades: { speed: 0, service: 1, waiting: 0 } });
    expect((await upgrade('nope')).statusCode).toBe(400);
  });
  it('当天已开门未日结时不能买；开门时的升级快照不受之后影响', async () => {
    await ctx.pool.query("INSERT INTO pet_match.salon_progress(player_id, day, coins) VALUES($1, 2, 5000)", [player]);
    const ticket = (await open()).json() as SalonTicket;
    expect((await upgrade('speed')).json()).toEqual({ error: 'day_open' });
    await close(ticket, { tips: 0, servedCount: 0, leftCount: 0, servedPets: [] });
    expect((await upgrade('speed')).json()).toMatchObject({ day: 3, upgrades: { speed: 1 } });
    expect(ticket.upgrades).toEqual({ speed: 0, service: 0, waiting: 0 });
  });
  it('并发购买只成功一次，小费不会扣成负数', async () => {
    await ctx.pool.query("INSERT INTO pet_match.salon_progress(player_id, day, coins) VALUES($1, 2, 700)", [player]);
    const results = await Promise.all(Array.from({ length: 5 }, () => upgrade('waiting')));
    expect(results.filter((r) => r.statusCode === 200)).toHaveLength(1);
    expect((await get()).json()).toMatchObject({ coins: 0, upgrades: { waiting: 1 } });
  });
});
