import { expect, it } from 'vitest';
import { showcaseItems } from './showcase.content';
import { demos } from './showcase.demos';
import { chooseGroup, groups, inGroup } from './showcase.filter';
import { featuredIn, featuredItems } from './showcase.featured';
import { rowSpan } from './showcase.layout';

it('uses each address once', () => {
  const slugs = showcaseItems.map(({ slug }) => slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});

it('has a demo for every component, and none left over', () => {
  expect(Object.keys(demos).toSorted()).toEqual(showcaseItems.map(({ slug }) => slug).toSorted());
});

it('gives taller demos more rows, always with room for the description', () => {
  expect(rowSpan(280)).toBeLessThan(rowSpan(472));
  expect(rowSpan(280) * 8).toBeGreaterThanOrEqual(280 + 82 + 16);
});

it('makes everything a component, a block or a widget', () => {
  const sizes = (['components', 'blocks', 'widgets'] as const).map(
    (value) => inGroup(showcaseItems, value).length,
  );
  expect(sizes).toHaveLength(3);
  expect(Math.min(...sizes)).toBeGreaterThan(0);
  expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(showcaseItems.length);
});

it.each([
  [null, '', 'components'],
  ['blocks', '', 'blocks'],
  // It was a tab once, so old links still lead somewhere.
  ['inspirational', '', 'components'],
  ['nonsense', '', 'components'],
  [null, '#huddle', 'blocks'],
  ['blocks', '#dock', 'components'],
  ['blocks', '#showcase', 'blocks'],
  ['blocks', '#clock-widget', 'blocks'],
])('opens the right tab for show=%s and %s', (show, hash, group) => {
  expect(chooseGroup(featuredItems, show, hash)).toBe(group);
});

it('shows only a few of each type on the home page, each in the right tab', () => {
  expect(groups.map(({ value }) => featuredIn(value).length)).toEqual([8, 6]);
  for (const tab of ['components', 'blocks'] as const) {
    expect(featuredIn(tab).every(({ group }) => group === tab)).toBe(true);
  }
});
