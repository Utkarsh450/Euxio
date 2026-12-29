import { expect, it } from 'vitest';
import { closedCount, partOf, radiusOf, summaryOf } from './activity-rings.math';

const goals = [
  { id: 'move', label: 'Move', unit: 'kcal', goal: 500, color: 'red' },
  { id: 'stand', label: 'Stand', unit: 'h', goal: 10, color: 'blue' },
];
const day = { id: 'mon', name: 'Monday', values: { move: 750, stand: 5 } };

it('goes past a full ring, and never below an empty one', () => {
  expect(goals.map((goal) => partOf(goal, day))).toEqual([1.5, 0.5]);
  expect(partOf({ ...goals[0]!, goal: 0 }, day)).toBe(0);
  expect(partOf(goals[0]!, undefined)).toBe(0);
});

it('puts each ring inside the last one', () => {
  expect(radiusOf(0, 10, 2)).toBe(45);
  expect(radiusOf(1, 10, 2)).toBe(33);
  expect(radiusOf(9, 10, 2)).toBe(0);
});

it('does not let one long ring make up for an open one', () => {
  expect(closedCount(goals, day)).toBe(1);
  expect(summaryOf(goals, day, null)).toEqual({ percent: 75, text: '1 of 2 closed' });
});

it('tells about one goal, or that everything is done', () => {
  expect(summaryOf(goals, day, 'move')).toEqual({ percent: 150, text: 'Move' });
  const full = { ...day, values: { move: 500, stand: 10 } };
  expect(summaryOf(goals, full, null)).toEqual({ percent: 100, text: 'All closed' });
});
