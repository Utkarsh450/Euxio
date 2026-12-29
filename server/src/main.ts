import { buildApp } from './app.ts';
import { makeCache, noCache } from './cache/cache.ts';
import { connectRedis } from './cache/redis.store.ts';
import { readEnv } from './config/env.ts';
import { countTogether } from './limits/hits.ts';
import { connect } from './database/database.ts';
import { makeGoogleClient } from './modules/auth/google.client.ts';
import { makeNotifier } from './modules/errors/errors.notify.ts';
import { errorDetails, makeLogger } from './shared/logger.ts';

const env = readEnv(process.env);
const logger = makeLogger({ level: env.logLevel, json: env.isProduction });
const database = connect(env.databaseUrl, (error) =>
  logger.error('Database connection lost', errorDetails(error)),
);
const onCacheProblem = (error: unknown) =>
  logger.warn('Redis does not answer, going on without it', errorDetails(error));
const cacheStore = env.redisUrl ? connectRedis(env.redisUrl, onCacheProblem) : null;
const cache = cacheStore ? makeCache(cacheStore, onCacheProblem) : noCache;
const counter = countTogether(cacheStore, onCacheProblem);
const google = makeGoogleClient(env.google);
const notify = makeNotifier(env.errorWebhookUrl);
const app = await buildApp({
  env,
  database,
  cache,
  cacheStore,
  counter,
  logger,
  google,
  notify,
});

/** Finishes the open requests first. */
async function stop(signal: string) {
  logger.info(`Stopping after ${signal}`);
  await app.close();
  await cacheStore?.close();
  await database.close();
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    stop(signal).catch((error: unknown) => {
      logger.error('Could not stop cleanly', errorDetails(error));
      process.exitCode = 1;
    });
  });
}

try {
  await app.listen({ host: env.host, port: env.port });
  logger.info(`Server listens on http://${env.host}:${env.port}`);
} catch (error) {
  logger.error('Could not start', errorDetails(error));
  await cacheStore?.close();
  await database.close();
  process.exitCode = 1;
}
