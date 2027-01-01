import { Blocks, Bot, Component, LayoutDashboard, LayoutGrid } from 'lucide-react';
import { CommandSearch } from '@/modules/library/command-search';
import { kindPath, newestRound, showcaseItems, topics } from '@/modules/library/showcase';
import { NavMenu } from '@/shared/ui/nav-menu';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { SiteHeader } from '@/shared/ui/site-header';
import { HeaderActions } from './header-actions.component';

/** A picture of one component from each part, so people see where a link leads. */
const picture = (slug: string) => (
  <PreviewPicture slug={slug} className="h-full w-full object-cover" />
);

const library = [
  {
    label: 'Components',
    description: 'Single controls, ready to try',
    to: '/components',
    Icon: Component,
    preview: picture('tilt-card'),
  },
  {
    label: 'Blocks',
    description: 'Larger pieces for a whole task',
    to: kindPath('blocks'),
    Icon: Blocks,
    preview: picture('expandable-list'),
  },
  {
    label: 'Widgets',
    description: 'Small live tiles, all animated',
    to: kindPath('widgets'),
    Icon: LayoutGrid,
    preview: picture('water-widget'),
  },
  {
    label: 'Workspace UI',
    description: 'For dashboards and daily tools',
    to: kindPath('workspace'),
    Icon: LayoutDashboard,
    preview: picture('task-board'),
  },
  {
    label: 'Agent kits',
    description: 'Skills and prompts for agents',
    to: '/agent-kits',
    badge: 'Soon',
    Icon: Bot,
    preview: picture('vanishing-input'),
  },
];

const links = [
  { label: 'Pricing', to: '/pricing' },
  { label: 'MCP', to: '/mcp' },
];

const searchItems = showcaseItems.map(({ slug, name, description, keywords, topic, round }) => ({
  slug,
  name,
  description,
  keywords,
  topic,
  isNew: round === newestRound,
}));

export function AppHeader() {
  return (
    <SiteHeader
      menu={<NavMenu label="Components" items={library} />}
      links={links}
      status={`${showcaseItems.length} ready to try`}
      search={<CommandSearch items={searchItems} topics={topics} />}
      controls={<HeaderActions />}
    />
  );
}
