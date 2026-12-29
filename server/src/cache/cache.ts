import type { z } from 'zod';

/** The few things we ask of Redis. Tests can hand in their own. */
export interface CacheStore {
  get: (key: string) => Promise<string | null>;
  /** Writes only when there is nothing yet. */
  add: (key: string, value: string, seconds: number) => Promise<void>;
  set: (key: string, value: string, seconds: number) => Promise<void>;
  isReady: () => boolean;
  close: () => Promise<void>;
}

export interface Cache {
  /** The kept answer, or a fresh one from `load`. Null is never kept. */
  remember: <Value>(
    key: string,
    schema: z.ZodType<Value>,
    load: () => Promise<Value | null>,
  ) => Promise<Value | null>;
  /** Call it after a change was saved. */
  forget: (key: string) => Promise<void>;
}

/** How long an answer is kept. Changes made by hand in the database show after this time. */
export const KEEP_SECONDS = 60;
/** Longer than any query may take, so an old answer that was still on its way is not kept. */
const CLOSED_SECONDS = 15;
/** Stands in place of an answer: ask the database, and keep nothing for now. */
const CLOSED = 'closed';

/** Never the reason something fails: without Redis, every answer comes from the database. */
export function makeCache(store: CacheStore, onProblem: (error: unknown) => void): Cache {
  async function attempt<Result>(work: () => Promise<Result>): Promise<Result | null> {
    if (!store.isReady()) return null;
    try {
      return await work();
    } catch (error) {
      onProblem(error);
      return null;
    }
  }

  return {
    async remember(key, schema, load) {
      const kept = await attempt(async () => store.get(key));
      if (kept !== null && kept !== CLOSED) {
        const known = await attempt(async () => schema.parse(JSON.parse(kept)));
        if (known !== null) return known;
      }
      const fresh = await load();
      if (fresh !== null) {
        await attempt(async () => store.add(key, JSON.stringify(fresh), KEEP_SECONDS));
      }
      return fresh;
    },
    async forget(key) {
      await attempt(async () => store.set(key, CLOSED, CLOSED_SECONDS));
    },
  };
}

/** For a server without Redis. */
export const noCache: Cache = {
  remember: async (_key, _schema, load) => load(),
  forget: async () => {},
};
