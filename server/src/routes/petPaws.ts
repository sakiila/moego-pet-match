import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { AppDeps } from '../app.ts';
import { changePetPaw, loadPawBook, loadPawNotices, PawError, readPetPaws, replyPetPaw } from '../services/petPaws.ts';
import { requirePlayer } from '../services/requirePlayer.ts';
import { communityEnabledFor } from '../social/community.ts';

const Identity = z.string().trim().min(1).max(200);
const Id = z.string().regex(/^[1-9]\d{0,17}$/);
const Version = z.number().int().nonnegative().max(2147483646);
const Limit = z.number().int().min(20).max(1000).default(20);
export const petPawRoutes: FastifyPluginAsync<AppDeps> = async (app, { pool, social }) => {
  /** 已通过 requirePlayer 校验的玩家是否在社交为主改版开关内。 */
  const open = (playerId: string) => communityEnabledFor(social?.community, playerId);
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof PawError) return reply.status(error.status).send({ error: error.status === 404 ? 'not_found' : error.status === 409 ? 'conflict' : 'invalid_request' });
    throw error;
  });
  app.get<{ Params: { id: string } }>('/api/pets/:id/paws', async (req, reply) => {
    const q = z.object({ playerId: Identity, cursor: Id.optional() }).strict().safeParse(req.query);
    if (!q.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(req, reply, pool, q.data.playerId)) return;
    return loadPawBook(pool, req.params.id, q.data.playerId, q.data.cursor ?? null, open(q.data.playerId));
  });
  app.put<{ Params: { id: string } }>('/api/pets/:id/paws', async (req, reply) => {
    const body = z.object({ playerId: Identity, message: z.enum(['cute','pets','play','love']).nullable(), version: Version, limit: Limit }).strict().safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(req, reply, pool, body.data.playerId)) return;
    return changePetPaw(pool, req.params.id, body.data.playerId, body.data.message, body.data.version, body.data.limit, open(body.data.playerId));
  });
  app.post<{ Params: { id: string; pawId: string } }>('/api/pets/:id/paws/:pawId/reply', async (req, reply) => {
    const body = z.object({ playerId: Identity, version: Version, limit: Limit }).strict().safeParse(req.body);
    if (!body.success || !Id.safeParse(req.params.pawId).success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(req, reply, pool, body.data.playerId)) return;
    return replyPetPaw(pool, req.params.id, body.data.playerId, req.params.pawId, body.data.version, body.data.limit, open(body.data.playerId));
  });
  app.post<{ Params: { id: string } }>('/api/pets/:id/paws/read', async (req, reply) => {
    const body = z.object({ playerId: Identity, kind: z.enum(['message','reply']), ids: z.array(Id).min(1).max(100) }).strict().safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(req, reply, pool, body.data.playerId)) return;
    return readPetPaws(pool, req.params.id, body.data.playerId, body.data.ids, body.data.kind, open(body.data.playerId));
  });
  app.get<{ Params: { id: string } }>('/api/players/:id/paw-notices', async (req, reply) => {
    if (!await requirePlayer(req, reply, pool, req.params.id)) return;
    return loadPawNotices(pool, req.params.id, open(req.params.id));
  });
};
