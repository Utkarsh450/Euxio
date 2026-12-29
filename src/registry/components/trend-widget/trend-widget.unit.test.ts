import { expect, it } from 'vitest';
import { trendOf } from './trend-widget.logic';

it.each([
  [[40, 90, 50.3], 'up', 'Up 10.3 points'],
  [[50, 45], 'down', 'Down 5 points'],
  [[50, 90, 50], 'flat', 'No change'],
  [[], 'flat', 'No change'],
])('reads %j as %s', (history, way, words) => {
  expect(trendOf(history)).toMatchObject({ way, words });
});
