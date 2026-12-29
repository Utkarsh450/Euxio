import { useEffect } from 'react';
import { useIsAdmin } from '@/modules/account';
import { useReviewStore } from './review.store';

/** How many requests wait for the admin. Null for everyone else, who never ask our server. */
export function useWaitingCount(): number | null {
  const isAdmin = useIsAdmin();
  const count = useReviewStore(({ waiting }) => waiting?.length ?? 0);
  useEffect(() => {
    if (!isAdmin) return undefined;
    void useReviewStore.getState().load();
    // The next person at this computer may not be the admin.
    return () => useReviewStore.setState({ waiting: null, failed: false });
  }, [isAdmin]);
  return isAdmin ? count : null;
}
