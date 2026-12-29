import { useCallback, useSyncExternalStore } from 'react';

const unknown = () => null;

/** The time, in steps of `every` milliseconds. Null in static HTML, which cannot know it. */
export function useNow(every = 1000): number | null {
  const subscribe = useCallback(
    (changed: () => void) => {
      let timer: ReturnType<typeof setTimeout>;
      // Waits for the next full step each time, so it does not drift.
      const wait = () => {
        timer = setTimeout(
          () => {
            changed();
            wait();
          },
          every - (Date.now() % every),
        );
      };
      wait();
      return () => clearTimeout(timer);
    },
    [every],
  );
  return useSyncExternalStore(subscribe, () => Math.floor(Date.now() / every) * every, unknown);
}
