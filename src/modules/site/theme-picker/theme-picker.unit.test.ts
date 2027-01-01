import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseThemeMode, THEME_STORAGE_KEY } from './theme-picker.config';
import { themeScript } from './theme-picker.script';

function runWith(saved: string | null) {
  const dataset: Record<string, string> = {};
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key === THEME_STORAGE_KEY ? saved : null),
  });
  vi.stubGlobal('document', { documentElement: { dataset } });
  // oxlint-disable-next-line typescript/no-implied-eval -- runs the exact inline script we ship
  new Function(themeScript)();
  return dataset.theme;
}

describe('parseThemeMode', () => {
  it.each(['light', 'dark'])('keeps %s', (mode) => {
    expect(parseThemeMode(mode)).toBe(mode);
  });

  // "system" was a choice in older versions.
  it.each([undefined, null, 'system', 'purple', 1, {}])('replaces %s with dark', (value) => {
    expect(parseThemeMode(value)).toBe('dark');
  });
});

describe('themeScript', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('applies a saved theme', () => {
    expect(runWith('{"state":{"mode":"light"},"version":0}')).toBe('light');
  });

  it.each([null, 'not json', '{"state":{"mode":"purple"}}', '{"state":{"mode":"system"}}'])(
    'leaves the page alone for %s',
    (saved) => {
      expect(runWith(saved)).toBeUndefined();
    },
  );
});
