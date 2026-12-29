import { expect, it } from 'vitest';
import { decode, isSettledAt, pickFrom } from './decoding-text.decode';

const wrongCount = (progress: number) =>
  decode('Hello big world', progress, () => 'x')
    .flat()
    .filter(({ wrong }) => wrong !== null).length;

it('keeps the real text at every moment, so the line never moves', () => {
  for (const progress of [0, 0.3, 1]) {
    const words = decode('Hello big world', progress, () => 'x');
    expect(words.map((word) => word.map(({ real }) => real).join(''))).toEqual([
      'Hello',
      'big',
      'world',
    ]);
  }
});

it('starts wrong, only gets better, and ends right', () => {
  const counts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(wrongCount);
  expect(counts[0]).toBe(13);
  expect(counts.at(-1)).toBe(0);
  expect(counts).toEqual(counts.toSorted((a, b) => b - a));
});

it('never leaves a letter wrong at the end', () => {
  for (let index = 0; index < 200; index += 1) expect(isSettledAt(index, 200, 1)).toBe(true);
});

it('counts an emoji as one letter and accepts an empty text', () => {
  expect(decode('🎉a', 1, () => 'x')[0]).toHaveLength(2);
  expect(decode('', 0, () => 'x')).toEqual([[]]);
});

it('picks only from the given letters', () => {
  const pick = pickFrom('ab');
  expect(Array.from({ length: 50 }, pick).join('')).toMatch(/^[ab]{50}$/);
});
