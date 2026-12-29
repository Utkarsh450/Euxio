import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { makeGuard } from '../auth/auth.guard.ts';
import { devicesResponse, pageQuery, sessionParams } from './sessions.schema.ts';
import { makeSessions } from './sessions.service.ts';

interface SessionsOptions {
  env: Env;
  database: Database;
  cache: Cache;
}

const done = { response: { 204: z.null() } };

/** The devices a person is logged in on. */
export const sessionsRoutes: FastifyPluginAsyncZod<SessionsOptions> = async (
  app,
  { env, database, cache },
) => {
  const sessions = makeSessions(database, cache);
  const { requireSession } = makeGuard(env, sessions);

  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  app.get(
    '/sessions',
    { schema: { querystring: pageQuery, response: { 200: devicesResponse } } },
    // oxlint-disable-next-line oxc/no-async-endpoint-handlers -- Fastify waits for it, Express would not
    async (request) => sessions.list(await requireSession(request), request.query.cursor),
  );

  app.delete('/sessions/others', { schema: done }, async (request, reply) => {
    await sessions.closeOthers(await requireSession(request));
    return reply.code(204).send(null);
  });

  app.delete(
    '/sessions/:id',
    { schema: { params: sessionParams, ...done } },
    async (request, reply) => {
      const { userId } = await requireSession(request);
      // Someone else's device gets the same answer, so nobody learns that it exists.
      if (!(await sessions.closeOne(userId, request.params.id))) {
        throw new AppError(404, 'no_such_device', 'This device is not logged in');
      }
      return reply.code(204).send(null);
    },
  );
};
