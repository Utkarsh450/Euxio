/** How often someone was here in the current stretch of time, and how many milliseconds of it are left. */
export interface Hits {
  current: number;
  ttl: number;
}

/** Counts visits. Tests can hand in their own. */
export interface HitCounter {
  isReady: () => boolean;
  count: (key: string, milliseconds: number) => Promise<Hits>;
}

/** Enough for a busy minute. Beyond it the oldest go first, so nobody can fill the memory. */
const MOST = 10_000;

/** Counts in this process only. It stands in while there is no Redis. */
export function countInMemory(now: () => number = Date.now): HitCounter {
  const known = new Map<string, { current: number; ends: number }>();
  return {
    isReady: () => true,
    async count(key, milliseconds) {
      const time = now();
      let entry = known.get(key);
      if (!entry || entry.ends <= time) {
        // Added again at the end, because a map keeps the order in which things came.
        known.delete(key);
        entry = { current: 0, ends: time + milliseconds };
        known.set(key, entry);
        const oldest = known.keys().next();
        if (known.size > MOST && !oldest.done) known.delete(oldest.value);
      }
      entry.current += 1;
      return { current: entry.current, ttl: entry.ends - time };
    },
  };
}

/**
 * All servers count together in Redis. When it does not answer, each one goes on counting by
 * itself, so there is always a limit, and a missing Redis never turns people away.
 */
export function countTogether(
  shared: HitCounter | null,
  onProblem: (error: unknown) => void,
  own: HitCounter = countInMemory(),
): HitCounter {
  return {
    isReady: () => true,
    async count(key, milliseconds) {
      if (shared?.isReady()) {
        try {
          return await shared.count(key, milliseconds);
        } catch (error) {
          onProblem(error);
        }
      }
      return own.count(key, milliseconds);
    },
  };
}
