import type { featuredLoaders } from './showcase.demos.featured';
import { libraryItems, type ShowcaseItem } from './showcase.library';

type FeaturedSlug = keyof typeof featuredLoaders;
type FeaturedItem = ShowcaseItem & { slug: FeaturedSlug };

/**
 * The best of each kind, picked by hand. In this order the columns end together, with two and with
 * three of them.
 */
const featured: readonly FeaturedSlug[] = [
  'koi-pond',
  'horizon-glow',
  'voice-threads',
  'agent-map',
  'shape-swarm',
  'standing-cards',
  'picture-drop',
  'burn-away',
  'peel-sticker',
  'now-playing',
  'glass-keys',
  'tear-ticket',
  'dot-wave',
  'bent-wall',
  'two-factor',
  'picture-trail',
  'agent-connections',
  'marker-text',
  'pixel-swap',
  'control-center',
];

/** Takes two columns where there are three. */
export const isWide = (slug: FeaturedSlug) => slug === 'agent-map';

export const featuredItems: readonly FeaturedItem[] = featured.flatMap(
  (slug) => libraryItems.find((item): item is FeaturedItem => item.slug === slug) ?? [],
);
