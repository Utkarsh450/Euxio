import { useEffect } from 'react';
import { THEME_COLORS, THEME_STORAGE_KEY } from './theme-picker.config';
import { useThemeStore } from './theme-picker.store';
import type { ThemeMode } from './theme-picker.types';

function colorBrowserBars(mode: ThemeMode) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[mode]);
}

/**
 * Many elements fade their colors on hover. During a switch they would lag behind the page,
 * so every transition is off until the new colors are in place.
 */
function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  colorBrowserBars(mode);
  if (root.dataset.theme === mode) return;
  root.dataset.themeSwitching = '';
  root.dataset.theme = mode;
  // Reading a style makes the browser apply the new colors before transitions return.
  getComputedStyle(root).getPropertyValue('color');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => delete root.dataset.themeSwitching);
  });
}

/** Loads the saved theme and keeps the page in step with the store. */
export function useThemeSync() {
  useEffect(() => {
    const unsubscribe = useThemeStore.subscribe(({ mode }) => applyTheme(mode));
    void useThemeStore.persist.rehydrate();
    // Another open tab changed the theme.
    const follow = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) void useThemeStore.persist.rehydrate();
    };
    window.addEventListener('storage', follow);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', follow);
    };
  }, []);
}

export const useIsDark = () => useThemeStore(({ mode }) => mode === 'dark');
