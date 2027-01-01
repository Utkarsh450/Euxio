import {
  Blocks,
  Component,
  LayoutDashboard,
  LayoutGrid,
  Shapes,
  type LucideIcon,
} from 'lucide-react';
import type { Kind } from '@/modules/library/showcase';

export interface NavEntry {
  label: string;
  to: string;
  soon?: true;
}

export const startGroups: readonly { label: string; entries: readonly NavEntry[] }[] = [
  {
    label: 'Intro',
    entries: [
      { label: 'Introduction', to: '/introduction' },
      { label: 'Installation', to: '/installation' },
      { label: 'All components', to: '/components' },
    ],
  },
  {
    label: 'For agents',
    entries: [
      { label: 'MCP server', to: '/mcp' },
      { label: 'Agent kits', to: '/agent-kits', soon: true },
    ],
  },
  { label: 'Your library', entries: [{ label: 'Saved', to: '/saved' }] },
];

/** The parts of the library, shown as icons. */
export const parts: readonly { kind: Kind; label: string; Icon: LucideIcon }[] = [
  { kind: 'all', label: 'All', Icon: Shapes },
  { kind: 'components', label: 'Components', Icon: Component },
  { kind: 'blocks', label: 'Blocks', Icon: Blocks },
  { kind: 'widgets', label: 'Widgets', Icon: LayoutGrid },
  { kind: 'workspace', label: 'Workspace', Icon: LayoutDashboard },
];
