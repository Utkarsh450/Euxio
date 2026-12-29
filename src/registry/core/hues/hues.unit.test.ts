import { expect, it } from 'vitest';
import { hueAt } from './hues';

it('gives neighbors different colors, and never runs out', () => {
  const row = Array.from({ length: 14 }, (_, index) => hueAt(index));
  row.slice(1).forEach((hue, index) => expect(hue).not.toBe(row[index]));
  expect(row.every((hue) => /^#[0-9a-f]{6}$/.test(hue))).toBe(true);
});
