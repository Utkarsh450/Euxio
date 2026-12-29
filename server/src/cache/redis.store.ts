import { createClient } from 'redis';
import { z } from 'zod';
import type { HitCounter } from '../limits/hits.ts';
import type { CacheStore } from './cache.ts';

/** Other programs may use the same Redis, so all our keys start alike. */
const PREFIX = 'component-library:';

/** Both in one step, or a server that stops in between would leave a count that never ends. */
const COUNT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
return { current, redis.call('PTTL', KEYS[1]) }
`;
const hitsSchema = z.tuple([z.number(), z.number()]);

/**
 * Connects in the background and keeps trying, so the server also starts without Redis.
 * A slow Redis is given up quickly: asking the database is faster than waiting.
 */
export function connectRedis(
  url: string,
  onError: (error: unknown) => void,
  prefix = PREFIX,
): CacheStore & HitCounter {
  const client = createClient({
    url,
    disableOfflineQueue: true,
    commandOptions: { timeout: 250 },
    socket: {
      connectTimeout: 2000,
      reconnectStrategy: (tries: number) => Math.min(200 * 2 ** tries, 10_000),
    },
  });
  let failing = false;
  client.on('ready', () => {
    failing = false;
  });
  // It tries again and again. One line in the log is enough.
  client.on('error', (error: unknown) => {
    if (!failing) onError(error);
    failing = true;
  });
  client.connect().catch(onError);

  return {
    get: async (key) => client.get(prefix + key),
    async add(key, value, seconds) {
      await client.set(prefix + key, value, {
        condition: 'NX',
        expiration: { type: 'EX', value: seconds },
      });
    },
    async set(key, value, seconds) {
      await client.set(prefix + key, value, { expiration: { type: 'EX', value: seconds } });
    },
    async count(key, milliseconds) {
      const answer = await client.eval(COUNT, {
        keys: [prefix + key],
        arguments: [String(milliseconds)],
      });
      const [current, ttl] = hitsSchema.parse(answer);
      return { current, ttl };
    },
    isReady: () => client.isReady,
    async close() {
      client.destroy();
    },
  };
}
