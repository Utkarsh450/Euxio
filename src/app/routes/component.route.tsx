import { Link } from 'react-router';
import { ComponentPage } from '@/modules/library/component-page';
import { useVisit } from '@/modules/user/recent';
import { libraryItems, slugAt } from '@/modules/library/showcase';
import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';
import type { Route } from './+types/component.route';

const itemAt = (pathname: string) => {
  const open = slugAt(pathname);
  return libraryItems.find(({ slug }) => slug === open);
};

/** In the words people search with. */
export function meta({ location }: Route.MetaArgs) {
  const item = itemAt(location.pathname);
  if (!item) {
    return pageMeta({ title: 'Not found', description: '', path: '/components', isPrivate: true });
  }
  return pageMeta({
    title: `${item.name} React component`,
    description: `${item.description}. For React and Tailwind CSS: add it with one command and own the code.`,
    path: `/components/${item.slug}`,
    picture: item.slug,
    markdown: `/components/${item.slug}.md`,
    parents: [{ name: 'Components', path: '/components' }],
  });
}

function NotFound() {
  return (
    <SimplePage
      compact
      title="There’s no component here"
      lead="The address may have changed. Choose one from the list, or look at all of them."
      sections={[]}
    >
      <Link
        to="/components"
        className="mt-8 inline-flex min-h-11 hover-lift items-center rounded-full bg-foreground px-5 text-small font-medium text-background"
      >
        See all components
      </Link>
    </SimplePage>
  );
}

export default function ComponentRoute({ params }: Route.ComponentProps) {
  const item = itemAt(`/components/${params.slug}`);
  useVisit(item?.slug);
  return item ? <ComponentPage key={item.slug} item={item} /> : <NotFound />;
}
