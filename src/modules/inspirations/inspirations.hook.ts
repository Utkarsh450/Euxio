import { useCallback, useEffect, useState } from 'react';
import { apiUrl, useAccountId } from '@/modules/account';
import { takesDesigns } from '@/shared/config/design-uploads';
import { fetchDesigns, fetchLiked, fetchTeam } from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';

/**
 * Loads the counts, the designs people asked for, and what this person likes. Our own picks are
 * in the page already, so nothing here is needed to read it.
 */
export function useInspirations() {
  const person = useAccountId();
  const next = useInspirationsStore((state) => state.next);
  const [first, setFirst] = useState<'loading' | 'ready' | 'failed'>(() =>
    useInspirationsStore.getState().designs.length > 0 ? 'ready' : 'loading',
  );
  const [work, setWork] = useState<'more' | 'failed' | null>(null);

  const loadFirst = useCallback(() => {
    if (!takesDesigns) return;
    fetchDesigns().then(
      (page) => {
        useInspirationsStore.getState().addPage(page, true);
        setFirst('ready');
      },
      () => setFirst((now) => (now === 'ready' ? now : 'failed')),
    );
  }, []);

  useEffect(() => {
    if (!apiUrl) return;
    const { setCounts, setCountsFailed } = useInspirationsStore.getState();
    fetchTeam().then(setCounts, setCountsFailed);
    loadFirst();
  }, [loadFirst]);

  function retry() {
    setFirst('loading');
    loadFirst();
  }

  useEffect(() => {
    if (person === undefined) return undefined;
    const { setLiked } = useInspirationsStore.getState();
    // Someone else's hearts must not stay.
    setLiked([]);
    if (person === null) return undefined;
    let left = false;
    fetchLiked().then(
      (slugs) => !left && setLiked(slugs),
      () => {},
    );
    return () => {
      left = true;
    };
  }, [person]);

  async function more() {
    if (!next || work === 'more') return;
    setWork('more');
    try {
      useInspirationsStore.getState().addPage(await fetchDesigns(next), false);
      setWork(null);
    } catch {
      setWork('failed');
    }
  }

  return { first, retry, hasMore: next !== null, work, more };
}
