import { describe, expect, it } from 'vitest';
import { canOpen, lineFill, stepNote, stepState } from './progress-tracker.steps';

const step = { id: 'a', label: 'A' };

it('knows done, current, visited and upcoming steps after going back', () => {
  expect([0, 1, 2, 3].map((index) => stepState(index, 1, 2))).toEqual([
    'done',
    'current',
    'visited',
    'upcoming',
  ]);
  expect(stepState(2, 3, 3)).toBe('done');
});

it('opens only steps that were visited and are not locked', () => {
  expect(canOpen(step, 'done')).toBe(true);
  expect(canOpen(step, 'visited')).toBe(true);
  expect(canOpen(step, 'current')).toBe(false);
  expect(canOpen(step, 'upcoming')).toBe(false);
  expect(canOpen({ ...step, locked: true }, 'done')).toBe(false);
});

describe('lineFill', () => {
  it.each([
    [0, 4, 0],
    [1, 3, 0.5],
    [4, 4, 1],
    [-1, 4, 0],
    [0, 1, 0],
    [0, 0, 0],
  ])('step %i of %i fills %d', (current, count, fill) => {
    expect(lineFill(current, count)).toBe(fill);
  });
});

it('says the problem before anything else', () => {
  expect(stepNote({ ...step, problem: 'Card declined' }, 'done')).toBe('Card declined');
  expect(stepNote(step, 'upcoming')).toBe('Not started');
});
