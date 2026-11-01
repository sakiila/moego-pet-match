import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { AppDeps } from '../app.ts';
import { buyUpgrade, closeDay, loadProgress, openDay, SalonError } from '../services/salon.ts';
import { requirePlayer } from '../services/requirePlayer.ts';
import { communityEnabledFor } from '../social/community.ts';

const Player = z.object({ playerId: z.string().min(1) });
const Report = z.object({
  playerId: z.string().min(1),
  tips: z.number().int().nonnegative().max(1_000_000),
  servedCount: z.number().int().nonnegative().max(1_000),
  leftCount: z.number().int().nonnegative().max(1_000),
  servedPets: z.array(z.string().min(1).max(120)).max(100),
}).strict();

/** 毛孩子美容台：只对社交为主改版开关内的本人开放，开关外与接口不存在一致。 */
export const salonRoutes: FastifyPluginAsync<AppDeps> = async (app, { pool, social }) => {
  const allowed = async (request: Parameters<typeof requirePlayer>[0], reply: FastifyReply, playerId: string) => {
    if (!await requirePlayer(request, reply, pool, playerId)) return false;
    if (communityEnabledFor(social?.community, playerId)) return true;
    reply.status(404).send({ error: 'not_found' });
    return false;
  };
  const fail = (reply: FastifyReply, error: unknown) => {
    if (error instanceof SalonError) return reply.status(error.status).send({ error: error.code });
    throw error;
  };

  app.get('/api/salon', async (request, reply) => {
    const q = Player.safeParse(request.query);
    if (!q.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await allowed(request, reply, q.data.playerId)) return;
    return loadProgress(pool, q.data.playerId);
  });
  app.post('/api/salon/days', async (request, reply) => {
    const body = Player.strict().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await allowed(request, reply, body.data.playerId)) return;
    try { return await openDay(pool, body.data.playerId); } catch (error) { return fail(reply, error); }
  });
  app.post<{ Params: { id: string } }>('/api/salon/days/:id/close', async (request, reply) => {
    const body = Report.safeParse(request.body);
    if (!body.success || !z.string().uuid().safeParse(request.params.id).success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await allowed(request, reply, body.data.playerId)) return;
    const { playerId, ...report } = body.data;
    try { return await closeDay(pool, playerId, request.params.id, report); } catch (error) { return fail(reply, error); }
  });
  app.post('/api/salon/upgrades', async (request, reply) => {
    const body = z.object({ playerId: z.string().min(1), line: z.enum(['speed', 'service', 'waiting']) }).strict().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await allowed(request, reply, body.data.playerId)) return;
    try { return await buyUpgrade(pool, body.data.playerId, body.data.line); } catch (error) { return fail(reply, error); }
  });
};
