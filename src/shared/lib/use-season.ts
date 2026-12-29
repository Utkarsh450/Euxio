import { useState } from 'react';
import { seasonIn, seasonOf, type Season } from './season';
import { useHydrated } from './use-hydrated';

/** While building the site, a season in the first address stays until the page is loaded again. */
const chosen =
  import.meta.env.DEV && typeof window !== 'undefined'
    ? seasonIn(window.location.search)
    : undefined;

/** Null at first, because the page is built ahead of time and can't know its season. */
export function useSeason(): Season | null {
  const hydrated = useHydrated();
  const [season] = useState(() => chosen ?? seasonOf(new Date()));
  return hydrated ? season : null;
}
