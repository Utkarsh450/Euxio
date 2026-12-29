import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { makeGuard } from '../auth/auth.guard.ts';
import { readDevice } from '../sessions/sessions.device.ts';
import { makeSessions } from '../sessions/sessions.service.ts';
import {
  errorParams,
  errorsQuery,
  errorsResponse,
  REPORT_BYTES,
  reportBody,
} from './errors.schema.ts';
import type { ErrorReports } from './errors.service.ts';

interface ErrorsOptions {
  env: Env;
  database: Database;
  cache: Cache;
  reports: ErrorReports;
}

/* oxlint-disable oxc/no-async-endpoint-handlers -- Fastify waits for them, Express would not */

/** The website says what went wrong, and an admin reads it. */
export const errorsRoutes: FastifyPluginAsyncZod<ErrorsOptions> = async (
  app,
  { env, database, cache, reports },
) => {
  const { requireAdmin } = makeGuard(env, makeSessions(database, cache));

  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  app.post(
    '/errors',
    {
      schema: { body: reportBody, response: { 204: z.null() } },
      bodyLimit: REPORT_BYTES,
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
    },
    async (request, reply) => {
      const { browser, system } = readDevice(request.headers['user-agent'] ?? null);
      const device = [browser, system].filter(Boolean).join(', ') || null;
      await reports.note({ ...request.body, source: 'website', device });
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/errors',
    { schema: { querystring: errorsQuery, response: { 200: errorsResponse } } },
    async (request) => {
      await requireAdmin(request);
      return reports.list(request.query.cursor);
    },
  );

  app.delete(
    '/errors/:id',
    { schema: { params: errorParams, response: { 204: z.null() } } },
    async (request, reply) => {
      await requireAdmin(request);
      await reports.remove(request.params.id);
      return reply.code(204).send(null);
    },
  );
};
