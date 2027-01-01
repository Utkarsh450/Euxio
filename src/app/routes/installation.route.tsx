import { InstallGuide } from '@/modules/library/install';
import { showcaseItems } from '@/modules/library/showcase';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Installation',
    description:
      'Add a component to React, Next.js, Vue, Svelte, Angular, Laravel or a plain page with one command.',
    path: '/installation',
  });

export default function InstallationRoute() {
  return <InstallGuide components={showcaseItems} />;
}
