import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { nothingSaved, parseSaved, SAVED_STORAGE_KEY, toggleSlug } from './saved.list';
import type { SavedState } from './saved.types';

export const useSavedStore = create<SavedState>()(
  persist(
    (set) => ({
      ...nothingSaved,
      failed: false,
      toggle: (slug) => set((data) => toggleSlug(data, slug)),
    }),
    {
      name: SAVED_STORAGE_KEY,
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ slugs, owner, changes }) => ({ slugs, owner, changes }),
      merge: (saved, current) => ({ ...current, ...parseSaved(saved) }),
      // Read in the browser only, so the first render is the same as the static HTML.
      skipHydration: true,
    },
  ),
);
