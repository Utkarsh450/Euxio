import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { makeGuard } from '../auth/auth.guard.ts';
import { makeSessions } from '../sessions/sessions.service.ts';
import {
  designSchema,
  designsResponse,
  likedResponse,
  likeResponse,
  pageQuery,
  slugParams,
  teamResponse,
  viewsBody,
} from './inspirations.schema.ts';
import { makeInspirations } from './inspirations.service.ts';

interface InspirationsOptions {
  env: Env;
  database: Database;
  cache: Cache;
}

const perMinute = (max: number) => ({ rateLimit: { max, timeWindow: '1 minute' } });

/* oxlint-disable oxc/no-async-endpoint-handlers -- Fastify waits for them, Express would not */

/** What everyone sees, and the likes and views of it. */
export const inspirationsRoutes: FastifyPluginAsyncZod<InspirationsOptions> = async (
  app,
  { env, database, cache },
) => {
  const { requireUser, findUser } = makeGuard(env, makeSessions(database, cache));
  const inspirations = makeInspirations(database, cache, env.cookieSecret);

  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  app.get(
    '/inspirations',
    { schema: { querystring: pageQuery, response: { 200: designsResponse } } },
    async (request) => inspirations.list(request.query.cursor),
  );

  app.get('/inspirations/team', { schema: { response: { 200: teamResponse } } }, async () =>
    inspirations.team(),
  );

  app.get(
    '/inspirations/liked',
    { schema: { response: { 200: likedResponse } } },
    async (request) => ({ slugs: await inspirations.liked((await requireUser(request)).id) }),
  );

  app.get(
    '/inspirations/:slug',
    { schema: { params: slugParams, response: { 200: designSchema } } },
    async (request) => inspirations.one(request.params.slug),
  );

  app.post(
    '/inspirations/views',
    { schema: { body: viewsBody, response: { 204: z.null() } }, config: perMinute(60) },
    async (request, reply) => {
      const user = await findUser(request);
      await inspirations.see(request.body.slugs, user?.id ?? request.visitor);
      return reply.code(204).send(null);
    },
  );

  for (const [method, liked] of [
    ['PUT', true],
    ['DELETE', false],
  ] as const) {
    app.route({
      method,
      url: '/inspirations/:slug/like',
      schema: { params: slugParams, response: { 200: likeResponse } },
      config: perMinute(60),
      handler: async (request) => {
        const { id } = await requireUser(request);
        return { likes: await inspirations.like(id, request.params.slug, liked) };
      },
    });
  }
};
