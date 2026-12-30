import { expect, it } from 'vitest';
import { showcaseItems } from './showcase.content';
import { demos } from './showcase.demos';
import { inGroup } from './showcase.filter';
import { featuredItems } from './showcase.featured';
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

it('shows twenty on the home page, each once, with something for agents and some widgets', () => {
  expect(new Set(featuredItems.map(({ slug }) => slug)).size).toBe(20);
  expect(featuredItems.some(({ slug }) => slug.startsWith('agent-'))).toBe(true);
  expect(inGroup(featuredItems, 'widgets').length).toBeGreaterThan(0);
});
