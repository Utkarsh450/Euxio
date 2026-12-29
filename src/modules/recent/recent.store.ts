import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { parseRecent, RECENT_STORAGE_KEY, visit } from './recent.list';

interface RecentState {
  slugs: readonly string[];
  add: (slug: string) => void;
  clear: () => void;
}

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      slugs: [],
      add: (slug) => set(({ slugs }) => ({ slugs: visit(slugs, slug) })),
      clear: () => set({ slugs: [] }),
    }),
    {
      name: RECENT_STORAGE_KEY,
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ slugs }) => ({ slugs }),
      merge: (saved, current) => ({ ...current, slugs: parseRecent(saved) }),
      // Read in the browser only, so the first render is the same as the static HTML.
      skipHydration: true,
    },
  ),
);
