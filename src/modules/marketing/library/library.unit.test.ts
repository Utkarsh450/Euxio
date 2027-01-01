import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { showcaseItems } from '@/modules/library/showcase';
import { previewPath } from '@/shared/ui/preview-picture';
import { deal } from './library.previews';

it('deals items out over the columns', () => {
  expect(deal([1, 2, 3, 4, 5], 3)).toEqual([[1, 4], [2, 5], [3]]);
});

it.each(showcaseItems.map(({ slug }) => slug))('%s has a picture for both themes', (slug) => {
  expect(existsSync(`public${previewPath(slug, 'light')}`)).toBe(true);
  expect(existsSync(`public${previewPath(slug, 'dark')}`)).toBe(true);
});
