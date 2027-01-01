import { expect, it } from 'vitest';
import { bestSaving, priceFormat } from './pricing-cards.price';

const plan = (monthly: number, yearly: number) => ({
  id: `${monthly}`,
  name: '',
  text: '',
  features: [],
  action: '',
  monthly,
  yearly,
});

it('writes cents only when there are some', () => {
  const dollars = priceFormat('USD', 'en-US');
  expect(dollars(0)).toBe('$0');
  expect(dollars(1200)).toBe('$1,200');
  expect(dollars(4.5)).toBe('$4.50');
});

it('finds the best saving, and never promises too much', () => {
  expect(bestSaving([plan(0, 0), plan(6, 4.5), plan(24, 19)])).toBe(25);
  expect(bestSaving([plan(3, 2)])).toBe(33);
  expect(bestSaving([plan(10, 9)])).toBe(10);
  expect(bestSaving([plan(5, 6)])).toBe(0);
  expect(bestSaving([])).toBe(0);
});
