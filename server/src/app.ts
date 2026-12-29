import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import type { Cache, CacheStore } from './cache/cache.ts';
import type { Env } from './config/env.ts';
import type { Database } from './database/database.ts';
import type { HitCounter } from './limits/hits.ts';
import { authRoutes } from './modules/auth/auth.routes.ts';
import type { GoogleClient } from './modules/auth/google.client.ts';
import type { Notify } from './modules/errors/errors.notify.ts';
import { errorsRoutes } from './modules/errors/errors.routes.ts';
import { makeErrorReports } from './modules/errors/errors.service.ts';
import { healthRoutes } from './modules/health/health.routes.ts';
import { inspirationsRoutes } from './modules/inspirations/inspirations.routes.ts';
import { requestsRoutes } from './modules/inspirations/requests.routes.ts';
import { savedRoutes } from './modules/saved/saved.routes.ts';
import { sessionsRoutes } from './modules/sessions/sessions.routes.ts';
import { compression } from './plugins/compression.ts';
import { errorHandler } from './plugins/error-handler.ts';
import { requestLog } from './plugins/request-log.ts';
import { security } from './plugins/security.ts';
import { visitor } from './plugins/visitor.ts';
import type { Logger } from './shared/logger.ts';

export interface AppParts {
  env: Env;
  database: Database;
  cache: Cache;
  /** Null when the server runs without Redis. */
  cacheStore: Pick<CacheStore, 'isReady'> | null;
  /** Counts for the limits. */
  counter: HitCounter;
  google: GoogleClient;
  /** Tells us about new problems. */
  notify: Notify;
  logger: Logger;
}

/** In milliseconds. A visitor who sends slowly, or an answer that never comes, must not hold a place. */
const HEADERS_IN = 10_000;
/** Long enough for a video of 8 MB on a slow connection. */
const REQUEST_IN = 120_000;
const ANSWER_IN = 25_000;
const LOOK_EVERY = 2000;

/** Who is believed about the address of a visitor: certain addresses, or the nearest few proxies. */
const trustOf = (proxies: Env['trustedProxies']) => {
  if (typeof proxies === 'number') return (_address: string, hop: number) => hop < proxies;
  return proxies.length > 0 ? proxies : false;
};

/** Puts the parts together. It opens nothing itself, so tests can hand in their own. */
export async function buildApp(parts: AppParts) {
  const app = Fastify({
    bodyLimit: 100_000,
    genReqId: () => randomUUID(),
    trustProxy: trustOf(parts.env.trustedProxies),
    requestTimeout: REQUEST_IN,
    handlerTimeout: ANSWER_IN,
    http: { headersTimeout: HEADERS_IN, connectionsCheckingInterval: LOOK_EVERY },
  });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  const reports = makeErrorReports({ ...parts, website: parts.env.webOrigin });
  await app.register(requestLog, parts);
  await app.register(visitor, parts.env);
  await app.register(security, parts);
  // After the limits, because it uses them for unknown addresses.
  await app.register(errorHandler, { ...parts, reports });
  await app.register(compression);
  await app.register(healthRoutes, parts);
  await app.register(authRoutes, parts);
  await app.register(savedRoutes, parts);
  await app.register(sessionsRoutes, parts);
  await app.register(inspirationsRoutes, parts);
  await app.register(requestsRoutes, parts);
  await app.register(errorsRoutes, { ...parts, reports });
  return app;
}
