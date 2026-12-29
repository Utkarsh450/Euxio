import { expect, it } from 'vitest';
import { copiesFor, wrap } from './marquee.loop';

it('stays inside one set in both directions', () => {
  expect(wrap(-120, 100)).toBe(-20);
  expect(wrap(30, 100)).toBe(-70);
  expect(wrap(-40, 100)).toBe(-40);
  expect(wrap(-40, 0)).toBe(0);
});

it('always covers the frame, also at the moment it starts over', () => {
  for (const [frame, size] of [
    [300, 100],
    [300, 299],
    [300, 1000],
    [301, 100],
  ] as const) {
    expect(copiesFor(frame, size) * size - size).toBeGreaterThanOrEqual(frame);
  }
});

it('does not fill the page with copies of something tiny or empty', () => {
  expect(copiesFor(5000, 1)).toBe(20);
  expect(copiesFor(300, 0)).toBe(1);
});
