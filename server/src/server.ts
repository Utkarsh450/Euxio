import { buildApp } from './app.ts';
import { makeCache, noCache } from './cache/cache.ts';
import { connectRedis } from './cache/redis.store.ts';
import type { Env } from './config/env.ts';
import { connect } from './database/database.ts';
import { countTogether } from './limits/hits.ts';
import { makeGoogleClient } from './modules/auth/google.client.ts';
import { makeNotifier } from './modules/errors/errors.notify.ts';
import { errorDetails, makeLogger } from './shared/logger.ts';

/** Puts the real parts together, the same way for every place where the server can run. */
export async function makeServer(env: Env) {
  const logger = makeLogger({ level: env.logLevel, json: env.isProduction });
  const database = connect(env.databaseUrl, {
    max: env.databaseConnections,
    onIdleError: (error) => logger.error('Database connection lost', errorDetails(error)),
  });
  const onCacheProblem = (error: unknown) =>
    logger.warn('Redis does not answer, going on without it', errorDetails(error));
  const cacheStore = env.redisUrl ? connectRedis(env.redisUrl, onCacheProblem) : null;
  const app = await buildApp({
    env,
    database,
    cache: cacheStore ? makeCache(cacheStore, onCacheProblem) : noCache,
    cacheStore,
    counter: countTogether(cacheStore, onCacheProblem),
    logger,
    google: makeGoogleClient(env.google),
    notify: makeNotifier(env.errorWebhookUrl),
  });
  return {
    app,
    logger,
    /** Finishes the open requests first. */
    close: async () => {
      await app.close();
      await cacheStore?.close();
      await database.$disconnect();
    },
  };
}
