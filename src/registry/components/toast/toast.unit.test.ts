import { describe, expect, it } from 'vitest';
import { stackLayout, toastDuration } from './toast.layout';

describe('toastDuration', () => {
  it('keeps toasts that need attention', () => {
    const base = { id: 'a', title: 'A' };
    expect(toastDuration(base)).toBe(5000);
    expect(toastDuration({ ...base, tone: 'error' })).toBeNull();
    expect(toastDuration({ ...base, tone: 'loading' })).toBeNull();
    expect(toastDuration({ ...base, action: { label: 'Undo', onClick: () => {} } })).toBeNull();
    expect(toastDuration({ ...base, tone: 'error', duration: 900 })).toBe(900);
    expect(toastDuration({ ...base, duration: Infinity })).toBeNull();
  });
});

describe('stackLayout', () => {
  const options = { heights: [60, 80, 40, 50], peek: 14, gap: 10 };

  it('tucks older toasts behind the newest one', () => {
    const { places, height } = stackLayout({ ...options, expanded: false });
    expect(height).toBe(60);
    expect(places.map(({ y }) => Math.abs(y))).toEqual([0, 14, 28, 28]);
    expect(places.every((place) => place.height === 60)).toBe(true);
    expect(places.map(({ visible }) => visible)).toEqual([true, true, true, false]);
  });

  it('fans out using the real height of each toast', () => {
    const { places, height } = stackLayout({ ...options, expanded: true });
    expect(places.slice(0, 3).map(({ y }) => Math.abs(y))).toEqual([0, 70, 160]);
    expect(height).toBe(200);
  });

  it('takes no space when empty', () => {
    expect(stackLayout({ ...options, heights: [], expanded: true }).height).toBe(0);
  });
});
