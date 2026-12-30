import type { featuredLoaders } from './showcase.demos.featured';
import { libraryItems, type ShowcaseItem } from './showcase.library';
import type { Tab } from './showcase.filter';

type FeaturedSlug = keyof typeof featuredLoaders;
type FeaturedItem = ShowcaseItem & { slug: FeaturedSlug };

/** The few shown on the home page, in this order. All others are on the components page. */
const featured: Readonly<Record<Tab, readonly FeaturedSlug[]>> = {
  components: [
    'koi-pond',
    'dock',
    'jelly-text',
    'sky-lanterns',
    'tilt-card',
    'assignee-picker',
    'water-picture',
    'slide-to-confirm',
  ],
  blocks: ['huddle', 'card-stack', 'agent-task', 'task-board', 'weather-card', 'voice-note'],
};

export const featuredIn = (tab: Tab): readonly FeaturedItem[] =>
  featured[tab].flatMap(
    (slug) => libraryItems.find((item): item is FeaturedItem => item.slug === slug) ?? [],
  );

export const featuredItems = (['components', 'blocks'] as const).flatMap(featuredIn);
