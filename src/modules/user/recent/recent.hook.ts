import { useEffect } from 'react';
import { useRecentStore } from './recent.store';

/** Remembers that this component was opened. Reads first, because another tab may have added some. */
export function useVisit(slug: string | undefined) {
  useEffect(() => {
    if (!slug) return;
    void useRecentStore.persist.rehydrate();
    useRecentStore.getState().add(slug);
  }, [slug]);
}

/** The components opened last in this browser, the newest first. */
export function useRecent() {
  useEffect(() => void useRecentStore.persist.rehydrate(), []);
  const slugs = useRecentStore((state) => state.slugs);
  const clear = useRecentStore((state) => state.clear);
  return { slugs, clear };
}
