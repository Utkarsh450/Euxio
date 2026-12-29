import { Link } from 'react-router';
import { ComponentPage } from '@/modules/component-page';
import { useVisit } from '@/modules/recent';
import { libraryItems, slugAt } from '@/modules/showcase';
import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';
import type { Route } from './+types/component.route';

const itemAt = (pathname: string) => {
  const open = slugAt(pathname);
  return libraryItems.find(({ slug }) => slug === open);
};

/** In the words people search with. The plain address shows the first component, so it points there. */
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
      lead="The address may have changed. Choose one from the list, or start with the first."
      sections={[]}
    >
      <Link
        to="/components"
        className="mt-8 inline-flex min-h-11 hover-lift items-center rounded-full bg-foreground px-5 text-small font-medium text-background"
      >
        Go to the first component
      </Link>
    </SimplePage>
  );
}

/** Also the plain /components address, which opens the first component. */
export default function ComponentRoute({ params }: Route.ComponentProps) {
  const item = itemAt(`/components/${params.slug ?? ''}`);
  // The plain address opens the first one by itself, so nobody chose it.
  useVisit(params.slug ? item?.slug : undefined);
  return item ? <ComponentPage key={item.slug} item={item} /> : <NotFound />;
}
