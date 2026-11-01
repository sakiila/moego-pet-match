import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { AppDeps } from '../app.ts';
import { requirePlayer } from '../services/requirePlayer.ts';
import { loadRescueProgress, saveRescueProgress } from '../services/rescue.ts';
import { RESCUE_LEVEL_COUNT } from '../../../web/src/api/rescue.ts';

const player = z.string().trim().min(1).max(100);
const level = z.number().int().min(1).max(RESCUE_LEVEL_COUNT);
const progress = z.object({ version: z.literal(1), currentLevel: level, completedLevels: z.array(level).max(RESCUE_LEVEL_COUNT) }).strict();

export const rescueRoutes: FastifyPluginAsync<AppDeps> = async (app, { pool }) => {
  app.get('/api/rescue/progress', async (request, reply) => {
    const q = z.object({ playerId: player }).strict().safeParse(request.query);
    if (!q.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(request, reply, pool, q.data.playerId)) return;
    return loadRescueProgress(pool, q.data.playerId);
  });
  app.post('/api/rescue/progress', async (request, reply) => {
    const body = z.object({ playerId: player, progress }).strict().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'invalid_request' });
    if (!await requirePlayer(request, reply, pool, body.data.playerId)) return;
    return saveRescueProgress(pool, body.data.playerId, body.data.progress);
  });
};
