import { useSearchParams } from 'react-router';
import { useHydrated } from './use-hydrated';

/** Links that change one value in the address and leave the others alone. */
export function useQueryLink(name: string): (value: string | null) => string {
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  return (value) => {
    // The static HTML does not know the query, so the first render must not use it.
    const next = new URLSearchParams(hydrated ? params : undefined);
    if (value === null) next.delete(name);
    else next.set(name, value);
    return next.size > 0 ? `?${next.toString()}` : '.';
  };
}
