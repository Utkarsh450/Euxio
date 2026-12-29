import { expect, it } from 'vitest';
import { priceText, within } from './order-widget.logic';

it('writes prices and stays within the limits', () => {
  expect(priceText(550)).toBe('$5.50');
  expect([within(-1, 9), within(4, 9), within(10, 9)]).toEqual([0, 4, 9]);
});
