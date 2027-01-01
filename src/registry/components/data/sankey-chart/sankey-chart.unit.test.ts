import { expect, it } from 'vitest';
import { bandOf, isBarLit, isLit, layoutOf } from './sankey-chart.layout';
import { describe as words, shareOf } from './sankey-chart.words';

const sources = [
  { id: 'a', label: 'Ads' },
  { id: 'b', label: 'Blog' },
];
const targets = [
  { id: 'x', label: 'Bought' },
  { id: 'y', label: 'Left' },
  { id: 'z', label: 'Saved' },
];
const flows = [
  { from: 'a', to: 'x', value: 30 },
  { from: 'a', to: 'y', value: 10 },
  { from: 'b', to: 'z', value: 60 },
];
const layout = layoutOf(sources, targets, flows, 5);

it('fills the height on the longer side and centers the shorter one', () => {
  expect(layout.total).toBe(100);
  const last = layout.right.at(-1);
  expect(layout.right[0]?.top).toBeCloseTo(0);
  expect((last?.top ?? 0) + (last?.height ?? 0)).toBeCloseTo(100);
  expect(layout.left[0]?.top).toBeCloseTo(2.5);
});

it('gives a bar the thickness of all its streams', () => {
  expect(layout.left[0]?.height).toBeCloseTo(36);
  expect(layout.streams.map(({ id }) => id)).toEqual(['a>x', 'a>y', 'b>z']);
});

it('adds up double flows, and skips empty and unknown ones', () => {
  const messy = [
    ...flows,
    { from: 'a', to: 'x', value: 5 },
    { from: 'b', to: 'x', value: 0 },
    { from: 'gone', to: 'x', value: 50 },
  ];
  const { total, streams } = layoutOf(sources, targets, messy);
  expect(total).toBe(105);
  expect(streams[0]?.value).toBe(35);
  expect(streams).toHaveLength(3);
});

it('survives having nothing to show', () => {
  expect(layoutOf(sources, targets, []).streams).toEqual([]);
  expect(shareOf(0, 0)).toBe('0%');
});

it('draws a band that is equally thick on both ends', () => {
  expect(bandOf(10, 50, 5)).toBe(
    'M0,10.00 C50,10.00 50,50.00 100,50.00 L100,55.00 C50,55.00 50,15.00 0,15.00 Z',
  );
});

it('lights a stream and the bars it touches', () => {
  expect(layout.streams.map((stream) => isLit({ from: 'a' }, stream))).toEqual([true, true, false]);
  expect(isBarLit({ from: 'a' }, layout.streams, 'to', 'z')).toBe(false);
  expect(isBarLit({ from: 'a' }, layout.streams, 'to', 'y')).toBe(true);
});

it('names what is active', () => {
  const chart = { sources, targets, ...layout };
  expect(words('Visitors', chart, null)).toEqual({ title: 'Visitors', value: 100 });
  expect(words('Visitors', chart, { from: 'a' })).toEqual({ title: 'Ads', value: 40 });
  expect(words('Visitors', chart, { from: 'a', to: 'y' })).toEqual({
    title: 'Ads to Left',
    value: 10,
  });
});
