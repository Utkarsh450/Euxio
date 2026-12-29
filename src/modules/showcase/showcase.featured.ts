import { libraryItems, type ShowcaseItem } from './showcase.library';
import type { Tab } from './showcase.filter';

/** The few shown on the home page, in this order. All others are on the components page. */
const featured: Readonly<Record<Tab, readonly string[]>> = {
  components: [
    'koi-pond',
    'dock',
    'jelly-text',
    'sky-lanterns',
    'tilt-card',
    'assignee-picker',
    'shatter-picture',
    'slide-to-confirm',
  ],
  blocks: ['huddle', 'card-stack', 'agent-task', 'task-board', 'weather-card', 'voice-note'],
  // Whole designs are no components. They come from the inspirations.
  inspirational: [],
};

export const featuredIn = (tab: Tab): readonly ShowcaseItem[] =>
  featured[tab].flatMap((slug) => libraryItems.find((item) => item.slug === slug) ?? []);

export const featuredItems = (['components', 'blocks'] as const).flatMap(featuredIn);
