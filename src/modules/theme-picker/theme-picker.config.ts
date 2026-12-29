import type { ThemeMode } from './theme-picker.types';

export const THEME_STORAGE_KEY = 'site-theme';
/** For everyone who has not chosen, whatever their device is set to. */
export const DEFAULT_THEME_MODE: ThemeMode = 'dark';
export const THEME_MODES = ['light', 'dark'] as const satisfies readonly ThemeMode[];

/** The browser's own bars, such as the address bar on a phone. The same as `--background`. */
export const THEME_COLORS = { light: '#ffffff', dark: '#0a0a0a' } as const;

/** Saved values can be old or edited by hand, so anything unknown becomes the default. */
export function parseThemeMode(value: unknown): ThemeMode {
  return THEME_MODES.find((mode) => mode === value) ?? DEFAULT_THEME_MODE;
}
