import { useEffect } from 'react';
import { useAccountId } from '@/modules/user/account';
import { handOver, SAVED_STORAGE_KEY } from './saved.list';
import { useSavedStore } from './saved.store';
import { syncSaved } from './saved.sync';

/** Keeps the list of this browser and the account of the person the same. */
function useSavedSync() {
  const person = useAccountId();
  const changes = useSavedStore((state) => state.changes);

  useEffect(() => {
    if (person === undefined) return undefined;
    useSavedStore.setState((data) => handOver(data, person));
    if (person === null) return undefined;
    const sync = () => {
      if (document.visibilityState === 'visible') void syncSaved();
    };
    sync();
    // Another device may have changed the list meanwhile.
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('online', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('online', sync);
    };
  }, [person]);

  useEffect(() => {
    if (person && changes.length > 0) void syncSaved();
  }, [person, changes]);
}

/** Reads the list once, and again when another tab changes it. Use it once on a page. */
export function useSavedSlugs(): readonly string[] {
  useEffect(() => {
    void useSavedStore.persist.rehydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === SAVED_STORAGE_KEY) void useSavedStore.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  // After reading, because the list has to be there before it can be handed over.
  useSavedSync();
  return useSavedStore((state) => state.slugs);
}
