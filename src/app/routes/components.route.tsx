import { Catalog } from '@/modules/library/catalog';
import { libraryItems } from '@/modules/library/showcase';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'React components',
    description: `${libraryItems.length} React components, sorted by what they are for: AI agents, text effects, backgrounds, landing pages, forms, charts and more. Add one with one command and own the code.`,
    path: '/components',
  });

export default function ComponentsRoute() {
  return <Catalog />;
}
