import { expect, it } from 'vitest';
import { barsOf } from './boarding-widget.logic';

it('draws the same bars for the same text', () => {
  expect(barsOf('JFK')).toEqual(barsOf('JFK'));
  expect(barsOf('JFK')).not.toEqual(barsOf('CDG'));
  expect(barsOf('JFK', 8)).toHaveLength(8);
  expect(Math.min(...barsOf('JFK'))).toBeGreaterThanOrEqual(1);
});
