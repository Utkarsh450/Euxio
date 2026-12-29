import type { FastifyRateLimitOptions, FastifyRateLimitStoreCtor } from '@fastify/rate-limit';
import { z } from 'zod';
import type { HitCounter } from './hits.ts';

const routeSchema = z.object({
  routeInfo: z.object({
    method: z.union([z.string(), z.array(z.string())]).default('any'),
    url: z.string().default(''),
  }),
});

/** Makes our counter fit the limiter. A route with a limit of its own also counts by itself. */
export function limitStore(counter: HitCounter): FastifyRateLimitStoreCtor {
  class LimitStore {
    private readonly name: string;

    constructor(_options: FastifyRateLimitOptions, name = 'all') {
      this.name = name;
    }

    incr(
      key: string,
      callback: (error: Error | null, result?: { current: number; ttl: number }) => void,
      milliseconds: number,
    ) {
      counter.count(`limit:${this.name}:${key}`, milliseconds).then(
        (hits) => callback(null, hits),
        (error: unknown) => callback(error instanceof Error ? error : new Error('Not counted')),
      );
    }

    // The limiter hands the route over inside `routeInfo`, which its types leave out.
    child(options: object) {
      const { method, url } = routeSchema.parse(options).routeInfo;
      return new LimitStore({}, `${String(method)} ${url}`);
    }
  }
  return LimitStore;
}
