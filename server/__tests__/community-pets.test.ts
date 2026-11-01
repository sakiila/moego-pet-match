import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildAuthenticatedApp, freshDatabase } from './helpers.ts';
import { createSession } from '../src/services/auth.ts';
import { speciesKind } from '../src/services/communityPets.ts';
import type { CommunityPet } from '../../web/src/api/types.ts';

// 社交为主改版：开关内的玩家公开认识任何上架宠物；开关外沿用「先收集」的旧规则。
let ctx: Awaited<ReturnType<typeof freshDatabase>>;
let app: ReturnType<typeof buildAuthenticatedApp>;
const owner = 'U_TEST_ALICE', stranger = 'U_TEST_ZHANG', outsider = 'U_TEST_BOB';
const cookie = async (who: string) => ({ cookie: `pet_match_session=${await createSession(ctx.pool, who)}` });
const book = (who: string) => app.inject(`/api/pets/mochi/paws?playerId=${who}`);
const leave = (who: string, message = 'love', version = 0) =>
  app.inject({ method: 'PUT', url: '/api/pets/mochi/paws', payload: { playerId: who, message, version } });

beforeAll(async () => {
  ctx = await freshDatabase();
  app = buildAuthenticatedApp({
    pool: ctx.pool,
    social: { publicOrigin: 'http://localhost', adminIds: [], startWorker: false, community: { mode: 'preview', previewIds: [owner, stranger] } },
  });
});
afterAll(async () => { await app.close(); await ctx.app.close(); await ctx.pool.end(); });
beforeEach(async () => {
  await ctx.pool.query('TRUNCATE pet_match.pet_paws RESTART IDENTITY');
  await ctx.pool.query("UPDATE pet_match.pets SET status='published',owner_user_id=$1 WHERE pet_id='mochi'", [owner]);
});

describe('社区宠物名录', () => {
  it('物种自由文本归一为猫、狗与其他', () => {
    expect(speciesKind('猫（布偶）')).toBe('cat');
    expect(speciesKind('狗(柯基)')).toBe('dog');
    expect(speciesKind('Dog')).toBe('dog');
    expect(speciesKind('鹦鹉')).toBe('pet');
    expect(speciesKind(null)).toBe('pet');
  });
  it('需要登录；开关外的玩家看到的与接口不存在一致', async () => {
    expect((await app.inject('/api/community/pets')).statusCode).toBe(401);
    expect((await app.inject({ url: '/api/community/pets', headers: await cookie(outsider) })).statusCode).toBe(404);
    expect((await ctx.app.inject({ url: '/api/community/pets', headers: await cookie(stranger) })).statusCode).toBe(404);
  });
  it('开关内的玩家看到全部上架宠物与主人，不论是否收集；人数只计有效留言', async () => {
    expect((await leave(stranger)).statusCode).toBe(200);
    const result = await app.inject({ url: '/api/community/pets', headers: await cookie(stranger) });
    expect(result.statusCode).toBe(200);
    expect(result.headers['cache-control']).toContain('no-store');
    const pets: CommunityPet[] = result.json().pets;
    const published = (await ctx.pool.query("SELECT count(*)::int AS n FROM pet_match.pets WHERE status='published'")).rows[0].n;
    expect(pets).toHaveLength(published);
    expect(pets.find((p) => p.petId === 'mochi')).toMatchObject({ owner: { userId: owner }, pawCount: 1, postCount: 0 });
    expect(Object.keys(pets[0]).sort()).toEqual(['name', 'owner', 'pawCount', 'petId', 'postCount', 'species']);
  });
});

describe('改版开关内的爪印簿', () => {
  it('未收集也能查看和留言；主人仍不能给自家留言', async () => {
    expect((await book(stranger)).json()).toMatchObject({ own: false, count: 0, mine: null });
    expect((await leave(stranger)).json()).toMatchObject({ count: 1, mine: { message: 'love' } });
    expect((await leave(owner)).statusCode).toBe(400);
  });
  it('开关外仍要求先收集，且看不到未收集者的留言', async () => {
    expect((await book(outsider)).statusCode).toBe(404);
    expect((await leave(outsider)).statusCode).toBe(404);
    await leave(stranger);
    const game = (await ctx.pool.query(`INSERT INTO pet_match.games(player_id,mode,rules_version,seed,lineup)
      VALUES($1,'normal',1,1,'{}') RETURNING game_id`, [outsider])).rows[0].game_id;
    await ctx.pool.query('INSERT INTO pet_match.collections(player_id,pet_id,first_game_id) VALUES($1,$2,$3)', [outsider, 'mochi', game]);
    expect((await book(outsider)).json()).toMatchObject({ count: 0, entries: [] });
    await ctx.pool.query('DELETE FROM pet_match.collections WHERE player_id=$1', [outsider]);
  });
  it('开关内的主人收到未收集者的留言提醒，可以回爪', async () => {
    const sent = (await leave(stranger)).json();
    expect((await app.inject(`/api/players/${owner}/paw-notices`)).json().messages).toEqual([{ petId: 'mochi', petName: 'Mochi', count: 1 }]);
    const replied = await app.inject({ method: 'POST', url: `/api/pets/mochi/paws/${sent.mine.id}/reply`, payload: { playerId: owner, version: 1 } });
    expect(replied.json().entries[0]).toMatchObject({ sender: { userId: stranger }, reply: { owner: { userId: owner } } });
    expect((await app.inject(`/api/players/${stranger}/paw-notices`)).json().replies).toEqual([{ petId: 'mochi', petName: 'Mochi', count: 1 }]);
  });
});

describe('改版开关内的宠物详情与宠物动态', () => {
  it('未收集也公开主人与认识人数，主人说与照片仍只给收集者和主人', async () => {
    await ctx.pool.query("UPDATE pet_match.pets SET owner_quote='Hi from Alice', photo_key='photos/mochi.jpg' WHERE pet_id='mochi'");
    expect((await app.inject(`/api/pets/mochi?playerId=${stranger}`)).json())
      .toMatchObject({ collected: false, owner: { userId: owner }, quote: null, hasPhoto: false, knownBy: { count: expect.any(Number) } });
    expect((await app.inject(`/api/pets/mochi?playerId=${outsider}`)).json()).toMatchObject({ owner: null, knownBy: null });
  });
  it('动态可按宠物筛选，只返回关联这只宠物且仍在展示的动态', async () => {
    await ctx.pool.query("DELETE FROM pet_match.social_posts");
    await ctx.pool.query(`INSERT INTO pet_match.social_posts(id,author_id,body,source,pet_id,created_at) VALUES
      (gen_random_uuid(),$1,'mochi day','native','mochi',now()),
      (gen_random_uuid(),$1,'other day','native',NULL,now()),
      (gen_random_uuid(),$1,'hidden mochi','native','mochi',now())`, [owner]);
    await ctx.pool.query("UPDATE pet_match.social_posts SET hidden_at=now() WHERE body='hidden mochi'");
    const result = await app.inject({ url: '/api/social/posts?pet=mochi', headers: await cookie(stranger) });
    expect(result.statusCode).toBe(200);
    expect(result.json().posts.map((p: { body: string }) => p.body)).toEqual(['mochi day']);
    const all = await app.inject({ url: '/api/social/posts', headers: await cookie(stranger) });
    expect(all.json().posts).toHaveLength(2);
  });
});

