import {
  Blocks,
  Bot,
  Component,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { CommandSearch } from '@/modules/command-search';
import { useWaitingCount } from '@/modules/requests';
import { kindPath, newestRound, showcaseItems, topics } from '@/modules/showcase';
import { takesDesigns } from '@/shared/config/design-uploads';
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
  {
    label: 'Inspirational',
    description: 'Good sites, and what we learned',
    to: '/inspirational',
    Icon: Lightbulb,
    preview: picture('decoding-text'),
  },
];

/** Only the admin sees this one. */
const approvals = {
  label: 'Approvals',
  description: 'Requests that wait for you',
  to: '/review',
  Icon: ShieldCheck,
  preview: picture('agent-approval'),
};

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
  const waiting = useWaitingCount();
  const items =
    waiting === null || !takesDesigns
      ? library
      : [...library, waiting > 0 ? { ...approvals, badge: `${waiting} new` } : approvals];
  return (
    <SiteHeader
      menu={<NavMenu label="Components" items={items} />}
      links={links}
      status={`${showcaseItems.length} ready to try`}
      search={<CommandSearch items={searchItems} topics={topics} />}
      controls={<HeaderActions />}
    />
  );
}
