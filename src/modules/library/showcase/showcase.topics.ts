import type { ComponentTopic } from '@/registry/demo-kit';

/** What a component is for. The order is the order in the sidebar. */
export const topics = [
  {
    value: 'agents',
    label: 'AI agents',
    text: 'See what your agents do, correct them, and say yes or no.',
  },
  { value: 'text', label: 'Text effects', text: 'Headlines that people read twice.' },
  { value: 'buttons', label: 'Buttons & menus', text: 'Press, choose, confirm and find.' },
  {
    value: 'cards',
    label: 'Cards & galleries',
    text: 'Pictures and content to fan out, stack, tilt and open.',
  },
  {
    value: 'effects',
    label: 'Hands-on effects',
    text: 'Peel it, burn it, wipe it. Things that feel real.',
  },
  { value: 'backgrounds', label: 'Backgrounds', text: 'Something alive behind your words.' },
  { value: 'landing', label: 'Landing pages', text: 'Whole sections for a page that sells.' },
  { value: 'input', label: 'Forms & input', text: 'Every way to ask people for something.' },
  { value: 'work', label: 'Work & teams', text: 'Tasks, days, notes and the people behind them.' },
  { value: 'data', label: 'Data & charts', text: 'Numbers you can read, compare and explore.' },
  {
    value: 'feedback',
    label: 'Loading & feedback',
    text: 'What people see while they wait, and after.',
  },
  { value: 'media', label: 'Sound & pictures', text: 'Listen, compare and look closer.' },
  { value: 'widgets', label: 'Widgets', text: 'Small live tiles for things people check all day.' },
] as const satisfies readonly { value: ComponentTopic; label: string; text: string }[];

export type Topic = ComponentTopic;
