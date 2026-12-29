import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { COOKIE_STORAGE_KEY, parseCookieChoice } from './cookie-notice.config';
import type { CookieNoticeState } from './cookie-notice.types';

export const useCookieNoticeStore = create<CookieNoticeState>()(
  persist(
    (set) => ({
      choice: null,
      open: false,
      choose: (choice) => set({ choice, open: false }),
      reopen: () => set({ open: true }),
    }),
    {
      name: COOKIE_STORAGE_KEY,
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ choice }) => ({ choice }),
      merge: (saved, current) => {
        const choice = parseCookieChoice(
          typeof saved === 'object' && saved !== null && 'choice' in saved
            ? saved.choice
            : undefined,
        );
        return { ...current, choice, open: choice === null };
      },
      // Read in the browser only, so people who already chose never see a flash.
      skipHydration: true,
    },
  ),
);
