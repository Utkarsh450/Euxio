import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { useHydrated } from '@/shared/lib/use-hydrated';
import { featuredItems } from './showcase.featured';
import { chooseGroup } from './showcase.filter';
import { readKind } from './showcase.library';

/** The open tab lives in the address, so it can be shared. */
export function useShowcaseGroup() {
  const [params] = useSearchParams();
  const location = useLocation();
  // The static HTML does not know the address, so the first render must show the first tab.
  const hydrated = useHydrated();
  const hash = hydrated ? location.hash : '';
  const group = chooseGroup(featuredItems, hydrated ? params.get('show') : null, hash);
  const top = useRef<HTMLDivElement>(null);
  const last = useRef(group);

  useEffect(() => {
    if (last.current === group) return;
    last.current = group;
    // The browser could not scroll to this card before, because its tab was closed.
    const linked = featuredItems.some(({ slug }) => `#${slug}` === hash);
    if (linked) document.querySelector(hash)?.scrollIntoView?.();
    // A shorter list would leave you below it. Go back to its start.
    else if (top.current && top.current.getBoundingClientRect().top < 0) {
      top.current.scrollIntoView();
    }
  }, [group, hash]);

  return { group, top };
}

/** The part of the library in the address. The static HTML does not know it, so it starts with all. */
export function useKind() {
  const [params] = useSearchParams();
  return readKind(useHydrated() ? params.get('show') : null);
}
