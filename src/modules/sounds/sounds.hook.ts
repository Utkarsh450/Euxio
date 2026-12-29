import { useEffect } from 'react';
import { setSounds } from '@/registry/core/sound';
import { SOUNDS_STORAGE_KEY, useSoundsStore } from './sounds.store';

/** Loads the saved choice and passes it on to the components, also from another open tab. */
export function useSoundsSync() {
  useEffect(() => {
    const unsubscribe = useSoundsStore.subscribe(({ on }) => setSounds(on));
    const load = () => void useSoundsStore.persist.rehydrate();
    load();
    const follow = (event: StorageEvent) => {
      if (event.key === SOUNDS_STORAGE_KEY) load();
    };
    window.addEventListener('storage', follow);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', follow);
    };
  }, []);
}
