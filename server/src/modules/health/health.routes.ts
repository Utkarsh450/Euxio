import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { CacheStore } from '../../cache/cache.ts';
import type { Queryable } from '../../database/database.ts';
import { errorDetails, type Logger } from '../../shared/logger.ts';

const readySchema = z.object({
  status: z.enum(['ok', 'unavailable']),
  database: z.boolean(),
  cache: z.enum(['on', 'off', 'unavailable']),
});

interface HealthOptions {
  database: Queryable;
  cacheStore: Pick<CacheStore, 'isReady'> | null;
  logger: Logger;
}

export const healthRoutes: FastifyPluginAsyncZod<HealthOptions> = async (
  app,
  { database, cacheStore, logger },
) => {
  /** Only slower without it, so a missing cache never makes the server unready. */
  const cache = (): 'on' | 'off' | 'unavailable' =>
    cacheStore ? (cacheStore.isReady() ? 'on' : 'unavailable') : 'off';

  /** The process runs. A host restarts it when this stops answering. */
  app.get(
    '/health',
    { schema: { response: { 200: z.object({ status: z.literal('ok'), uptime: z.number() }) } } },
    async () => ({ status: 'ok' as const, uptime: Math.round(process.uptime()) }),
  );

  /** It can do its work too. A host sends no visitors here while this says no. */
  app.get(
    '/health/ready',
    { schema: { response: { 200: readySchema, 503: readySchema } } },
    async (_request, reply) => {
      try {
        await database.query('select 1');
        return { status: 'ok' as const, database: true, cache: cache() };
      } catch (error) {
        logger.error('Database is not reachable', errorDetails(error));
        return reply.code(503).send({ status: 'unavailable', database: false, cache: cache() });
      }
    },
  );
};
