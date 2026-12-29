import { expect, it } from 'vitest';
import type { PixelActivity } from '@/registry/core/pixel-mark';
import { clockText, columnsOf, filters, heightOf, isStuck, summaryOf } from './live-runs.list';
import type { LiveRun } from './live-runs.types';

const run = (activity: PixelActivity, pulse: readonly number[] = [], isMine = false): LiveRun => ({
  id: activity,
  title: activity,
  agent: { id: 'a', name: 'A', color: 'red' },
  note: '',
  activity,
  seconds: 0,
  pulse,
  isMine,
});

it('sums up what goes on', () => {
  expect(summaryOf([run('thinking'), run('writing'), run('waiting'), run('done')])).toBe(
    '2 running, 1 needs you',
  );
  expect(summaryOf([run('waiting'), run('waiting')])).toBe('2 need you');
  expect(summaryOf([run('done')])).toBe('Nothing is running');
});

it('sees a run that is stuck, but not one that waits or is over', () => {
  const quiet = [0.9, 0, 0, 0, 0, 0, 0];
  expect(isStuck(run('searching', quiet))).toBe(true);
  expect(isStuck(run('searching', [...quiet, 0.4]))).toBe(false);
  expect(isStuck(run('searching', [0, 0]))).toBe(false);
  for (const activity of ['waiting', 'queued', 'done', 'failed'] as const) {
    expect(isStuck(run(activity, quiet))).toBe(false);
  }
});

it('draws the pulse in whole pixels, the newest at the end', () => {
  expect([0, 0.2, 0.5, 1, 9, Number.NaN].map(heightOf)).toEqual([1, 1, 2, 4, 4, 1]);
  expect(columnsOf([0.1, 0.2], 4)).toEqual([null, null, 0.1, 0.2]);
  expect(columnsOf([1, 2, 3], 2)).toEqual([2, 3]);
});

it('filters, and writes times', () => {
  const runs = [run('waiting'), run('done', [], true)];
  expect(filters.map(({ fits }) => runs.filter(fits).length)).toEqual([2, 1, 1]);
  expect([3, 131, 3725].map(clockText)).toEqual(['0:03', '2:11', '1:02:05']);
});
