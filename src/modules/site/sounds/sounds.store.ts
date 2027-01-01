import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const SOUNDS_STORAGE_KEY = 'component-library-sounds';

interface SoundsState {
  on: boolean;
  setOn: (on: boolean) => void;
}

export const useSoundsStore = create<SoundsState>()(
  persist((set) => ({ on: true, setOn: (on) => set({ on }) }), {
    name: SOUNDS_STORAGE_KEY,
    storage: createJSONStorage(() => window.localStorage),
    partialize: ({ on }) => ({ on }),
    // Anything unexpected in the storage counts as on.
    merge: (saved, current) => ({
      ...current,
      on: !(typeof saved === 'object' && saved !== null && 'on' in saved && saved.on === false),
    }),
    // The first browser render must match the static HTML, so the hook loads this later.
    skipHydration: true,
  }),
);
