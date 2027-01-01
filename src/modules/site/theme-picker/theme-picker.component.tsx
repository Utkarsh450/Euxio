import { Moon, Sun } from 'lucide-react';
import { useIsDark, useThemeSync } from './theme-picker.hook';
import { useThemeStore } from './theme-picker.store';
import { themePickerStyles as styles } from './theme-picker.styles';

/** Switches between dark, which is the default, and light. */
export function ThemePicker() {
  useThemeSync();
  const setMode = useThemeStore((state) => state.setMode);
  const isDark = useIsDark();

  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={isDark}
      title={isDark ? 'Switch to light' : 'Switch to dark'}
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      className={styles.root}
    >
      {/* CSS picks the icon, so it is right before React starts. */}
      <Sun aria-hidden className={styles.sun} />
      <Moon aria-hidden className={styles.moon} />
    </button>
  );
}
