import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False in the static HTML and the first browser render, then true. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
