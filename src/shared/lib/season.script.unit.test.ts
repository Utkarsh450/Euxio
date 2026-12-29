// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { seasonOf } from './season';
import { seasonScript } from './season.script';

afterEach(() => vi.useRealTimers());

it('agrees with the rest of the website in every month', () => {
  vi.useFakeTimers();
  for (let month = 0; month < 12; month++) {
    vi.setSystemTime(new Date(2027, month, 15));
    // oxlint-disable-next-line no-new-func, typescript/no-implied-eval -- the page runs it as text, too
    new Function(seasonScript)();
    expect(document.documentElement.dataset['season']).toBe(seasonOf(new Date()));
  }
});
