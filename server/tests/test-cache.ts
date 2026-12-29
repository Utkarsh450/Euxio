import { randomUUID } from 'node:crypto';
import { makeCache } from '../src/cache/cache.ts';
import { connectRedis } from '../src/cache/redis.store.ts';

const url = process.env['TEST_REDIS_URL'] ?? 'redis://localhost:6379';

/** The real Redis, under names of its own that vanish by themselves within a minute. */
export async function makeTestCache() {
  const problems: unknown[] = [];
  const store = connectRedis(
    url,
    (error) => problems.push(error),
    `component-library-test:${randomUUID()}:`,
  );
  for (let tries = 0; !store.isReady(); tries += 1) {
    if (tries > 100) throw new Error('The tests need Redis', { cause: problems[0] });
    // oxlint-disable-next-line no-await-in-loop -- waits for the connection
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return { store, cache: makeCache(store, (error) => problems.push(error)), problems };
}
