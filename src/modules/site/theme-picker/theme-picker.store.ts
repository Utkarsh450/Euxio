import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_THEME_MODE, parseThemeMode, THEME_STORAGE_KEY } from './theme-picker.config';
import type { ThemeState } from './theme-picker.types';

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: DEFAULT_THEME_MODE,
      setMode: (mode) => set({ mode }),
    }),
    {
      name: THEME_STORAGE_KEY,
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ mode }) => ({ mode }),
      merge: (saved, current) => ({
        ...current,
        mode: parseThemeMode(
          typeof saved === 'object' && saved !== null && 'mode' in saved ? saved.mode : undefined,
        ),
      }),
      // The first browser render must match the static HTML, so the hook loads this later.
      skipHydration: true,
    },
  ),
);
