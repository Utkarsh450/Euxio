import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { makeGuard } from '../auth/auth.guard.ts';
import { makeSessions } from '../sessions/sessions.service.ts';
import { changesBody, savedResponse } from './saved.schema.ts';
import { makeSaved } from './saved.service.ts';

interface SavedOptions {
  env: Env;
  database: Database;
  cache: Cache;
}

export const savedRoutes: FastifyPluginAsyncZod<SavedOptions> = async (
  app,
  { env, database, cache },
) => {
  const { requireUser } = makeGuard(env, makeSessions(database, cache));
  const saved = makeSaved(database, cache);

  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  /** Sends what changed in this browser and answers with the list of the account. */
  app.patch(
    '/saved',
    { schema: { body: changesBody, response: { 200: savedResponse } } },
    // oxlint-disable-next-line oxc/no-async-endpoint-handlers -- Fastify waits for it, Express would not
    async (request) => {
      const { id } = await requireUser(request);
      return { slugs: await saved.apply(id, request.body.changes) };
    },
  );
};
