import { expect, it } from 'vitest';
import { stateOf } from './countdown-pill.logic';

it.each([
  [null, { seconds: null, isOn: false, isSoon: false }],
  [0, { seconds: 60, isOn: false, isSoon: false }],
  [52_500, { seconds: 8, isOn: false, isSoon: true }],
  [60_000, { seconds: 0, isOn: true, isSoon: false }],
  [99_000, { seconds: 0, isOn: true, isSoon: false }],
])('knows where it is at %s', (now, state) => {
  expect(stateOf(60_000, now)).toEqual(state);
});
