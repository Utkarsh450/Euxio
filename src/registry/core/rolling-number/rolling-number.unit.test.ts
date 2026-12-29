import { describe, expect, it } from 'vitest';
import { rollBy, slotsOf } from './rolling-number.slots';

const keys = (text: string) => slotsOf(text).map(({ key }) => key);

describe('slotsOf', () => {
  it('keeps the colon and minutes in place when the hour gets longer', () => {
    expect(keys('10:00').slice(1)).toEqual(keys('9:45'));
  });
  it('keeps units as units when decimals disappear', () => {
    expect(keys('98.4K')).toEqual(expect.arrayContaining(['digit1', 'digit0']));
    expect(keys('165K')).toEqual(['digit2', 'digit1', 'digit0', 'K-end1']);
    expect(keys('98.4K').at(-1)).toBe('K-end1');
  });
  it('keeps a currency sign in place', () => {
    expect(keys('$1,250.00')[0]).toBe(keys('$999.00')[0]);
  });
  it.each(['$1,250,000.00', '1 000 000', '-12', '--', ''])(
    'never repeats a key in "%s"',
    (text) => {
      expect(new Set(keys(text)).size).toBe(keys(text).length);
    },
  );
});

describe('rollBy', () => {
  it.each([
    [9, 0, 1],
    [0, 9, -1],
    [2, 5, 3],
    [19, 3, 4],
    [-1, 9, 0],
  ])('from %i to %i rolls %i', (from, to, step) => {
    expect(rollBy(from, to)).toBe(step);
  });
});
