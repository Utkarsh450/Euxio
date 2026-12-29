import { expect, it } from 'vitest';
import { announce, lanesOf, linkPath, percentOf } from './agent-task.logic';
import type { Subtask, SubtaskStatus } from './agent-task.types';

const task = (status: SubtaskStatus, more: Partial<Subtask> = {}): Subtask => ({
  id: status,
  label: status,
  status,
  ...more,
});

it('counts done and running subtasks', () => {
  expect(percentOf([])).toBe(0);
  expect(percentOf([task('done'), task('running', { progress: 0.5 }), task('queued')])).toBe(50);
  expect(percentOf([task('running', { progress: 7 }), task('queued')])).toBe(50);
  // Nearly done is not done.
  expect(percentOf([task('running', { progress: 1 })])).toBe(99);
  expect(percentOf([task('done')])).toBe(100);
});

it('moves to the next lane after each retry, but never into the text', () => {
  const again = task('done', { retry: 'Types' });
  expect(lanesOf([task('done'), again, task('running'), task('queued')])).toEqual([0, 0, 1, 1]);
  expect(lanesOf([again, again, again, again])).toEqual([0, 1, 2, 2]);
});

it('draws straight lines and branches', () => {
  expect(linkPath(0, 0, 0)).toBe('M9 22V42');
  expect(linkPath(1, 0, 1)).toBe('M9 54C9 64 19 64 19 74');
});

it('says the most important thing', () => {
  expect(announce([task('running'), task('failed')])).toBe('Failed: failed');
  expect(announce([task('done'), task('running')])).toBe('Working on: running');
  expect(announce([task('done')])).toBe('All done');
  expect(announce([task('queued')])).toBe('');
  expect(announce([])).toBe('');
});
