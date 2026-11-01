import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createSession } from '../src/services/auth.ts';
import { freshDatabase } from './helpers.ts';

let ctx: Awaited<ReturnType<typeof freshDatabase>>;
let app: ReturnType<typeof buildApp>;
const player = 'U_TEST_BOB', other = 'U_TEST_ALICE';
const cookies: Record<string, string> = {};
const headers = (who = player) => ({ cookie: `pet_match_session=${cookies[who]}` });
const progress = (currentLevel: number, completedLevels: number[]) => ({ version: 1, currentLevel, completedLevels });
const get = (who = player, actor = who) => app.inject({ url: `/api/rescue/progress?playerId=${who}`, headers: headers(actor) });
const save = (value: object, who = player, actor = who) => app.inject({ method: 'POST', url: '/api/rescue/progress', headers: headers(actor), payload: { playerId: who, progress: value } });

beforeAll(async () => {
  ctx = await freshDatabase(false);
  app = buildApp({ pool: ctx.pool });
  for (const who of [player, other]) cookies[who] = await createSession(ctx.pool, who);
});
afterAll(async () => { await app.close(); await ctx.app.close(); await ctx.pool.end(); });
beforeEach(async () => { await ctx.pool.query('DELETE FROM pet_match.rescue_progress'); });

describe('护崽账号存档', () => {
  it('只允许登录本人读写', async () => {
    expect((await app.inject(`/api/rescue/progress?playerId=${player}`)).statusCode).toBe(401);
    expect((await app.inject({ method: 'POST', url: '/api/rescue/progress', payload: { playerId: player, progress: progress(2, [1]) } })).statusCode).toBe(401);
    expect((await get(player, other)).statusCode).toBe(403);
    expect((await save(progress(2, [1]), player, other)).statusCode).toBe(403);
    expect((await get('missing', player)).statusCode).toBe(404);
  });
  it('无存档返回第一关，读取不写入记录且禁止缓存', async () => {
    const r = await get();
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ progress: progress(1, []), updatedAt: null });
    expect(r.headers['cache-control']).toBe('no-store');
    expect((await ctx.pool.query('SELECT count(*) FROM pet_match.rescue_progress')).rows[0].count).toBe('0');
  });
  it('写入后另一个会话和新服务实例能恢复，其他身份保持独立', async () => {
    expect((await save(progress(9, [8, 1, 8]))).json().progress).toEqual(progress(9, [1, 8]));
    const second = buildApp({ pool: ctx.pool });
    try {
      const token = await createSession(ctx.pool, player);
      const r = await second.inject({ url: `/api/rescue/progress?playerId=${player}`, headers: { cookie: `pet_match_session=${token}` } });
      expect(r.json()).toMatchObject({ progress: progress(9, [1, 8]), updatedAt: expect.any(String) });
      expect((await get(other)).json().progress).toEqual(progress(1, []));
    } finally { await second.close(); }
  });
  it('重复和并发写入不丢失已完成关卡', async () => {
    const results = await Promise.all([save(progress(3, [1, 2])), save(progress(7, [5, 6])), save(progress(12, [11, 12]))]);
    expect(results.every(r => r.statusCode === 200)).toBe(true);
    expect((await get()).json().progress.completedLevels).toEqual([1, 2, 5, 6, 11, 12]);
    await save(progress(2, [1]));
    expect((await get()).json().progress).toEqual(progress(2, [1, 2, 5, 6, 11, 12]));
    expect((await ctx.pool.query('SELECT count(*) FROM pet_match.rescue_progress')).rows[0].count).toBe('1');
  });
  it('拒绝非法版本、关号、字段和完成列表，已保存数据不受影响', async () => {
    await save(progress(4, [1, 2, 3]));
    for (const bad of [progress(0, []), progress(13, []), progress(1, [0]), progress(1, [13]), { ...progress(1, []), version: 2 }, { ...progress(1, []), score: 100 }, progress(1, [1.5])]) {
      expect((await save(bad)).statusCode).toBe(400);
    }
    expect((await get()).json().progress).toEqual(progress(4, [1, 2, 3]));
  });
});
