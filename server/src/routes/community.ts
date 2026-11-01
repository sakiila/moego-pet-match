import type { FastifyPluginAsync } from 'fastify';
import type { AppDeps } from '../app.ts';
import { sessionPlayer } from '../services/auth.ts';
import { listCommunityPets } from '../services/communityPets.ts';
import { sessionToken } from '../services/requirePlayer.ts';
import { communityEnabledFor } from '../social/community.ts';

/** 社交为主改版专用接口；开关外的玩家看到的与接口不存在一致。 */
export const communityRoutes: FastifyPluginAsync<AppDeps> = async (app, { pool, social }) => {
  app.get('/api/community/pets', async (request, reply) => {
    reply.header('cache-control', 'private, no-store');
    const player = await sessionPlayer(pool, sessionToken(request));
    if (!player) return reply.status(401).send({ error: 'login_required' });
    if (!communityEnabledFor(social?.community, player)) return reply.status(404).send({ error: 'not_found' });
    return { pets: await listCommunityPets(pool) };
  });
};
