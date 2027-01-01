import { expect, it } from 'vitest';
import { lineAt, timeText } from './agenda-widget.logic';

const events = [
  { id: 'a', title: '', from: 600, to: 660 },
  { id: 'b', title: '', from: 720, to: 780 },
];

it.each([
  [500, { index: 0, part: 0, isOn: false }],
  [630, { index: 0, part: 0.5, isOn: true }],
  [700, { index: 1, part: 0, isOn: false }],
  [999, { index: 1, part: 1, isOn: false }],
])('puts the line at %i', (now, place) => {
  expect(lineAt(events, now)).toEqual(place);
});

it('writes minutes as a time', () => {
  expect(timeText(605)).toBe('10:05');
});
