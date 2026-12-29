import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { libraryItems } from './showcase.library';
import { previewPath } from '@/shared/ui/preview-picture';

it('every component has a picture, in light and dark', () => {
  const paths = libraryItems.flatMap(({ slug }) =>
    (['light', 'dark'] as const).map((theme) => previewPath(slug, theme)),
  );
  expect(paths.filter((path) => !existsSync(`public${path}`))).toEqual([]);
});

it('every component has a picture for links people share', () => {
  const names = ['home', ...libraryItems.map(({ slug }) => slug)];
  expect(names.filter((name) => !existsSync(`public/share/${name}.jpg`))).toEqual([]);
});
