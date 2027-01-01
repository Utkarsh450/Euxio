import type { ListedComponent } from '@/registry/demo-kit';
import { showcaseItems } from './showcase.content';
import { topics } from './showcase.topics';

export type ShowcaseItem = ListedComponent;

/** Which part of the library the side navigation lists. */
export const kinds = ['all', 'components', 'blocks', 'widgets', 'workspace'] as const;
export type Kind = (typeof kinds)[number];

/** Every component, category by category. The side navigation and "next" use this order. */
export const libraryItems: readonly ShowcaseItem[] = topics.flatMap(({ value }) =>
  showcaseItems.filter(({ topic }) => topic === value),
);

/** Unknown values in the address show everything. */
export const readKind = (value: string | null): Kind =>
  kinds.find((kind) => kind === value) ?? 'all';

export function ofKind(kind: Kind): readonly ShowcaseItem[] {
  if (kind === 'all') return libraryItems;
  if (kind === 'workspace') return libraryItems.filter(({ workspace }) => workspace);
  return libraryItems.filter(({ group }) => group === kind);
}

export const componentPath = (slug: string, kind: Kind = 'all') =>
  `/components/${slug}${kind === 'all' ? '' : `?show=${kind}`}`;

/** Every component of a part, category by category. */
export const catalogPath = (kind: Kind = 'all') =>
  `/components${kind === 'all' ? '' : `?show=${kind}`}`;

/** Opens a part of the library. It keeps the open component when that belongs to the part. */
export const kindPath = (kind: Kind, openSlug?: string): string =>
  ofKind(kind).some(({ slug }) => slug === openSlug)
    ? componentPath(openSlug ?? '', kind)
    : catalogPath(kind);

/** The component a page is about, or null on other pages. */
export function slugAt(pathname: string): string | null {
  const [page, slug] = pathname.split('/').filter(Boolean);
  return page === 'components' ? (slug ?? null) : null;
}

/** Others about the same topic, starting with the one after it, so no page shows the same few. */
export function relatedTo(slug: string, count: number): ShowcaseItem[] {
  const topic = libraryItems.find((item) => item.slug === slug)?.topic;
  const same = libraryItems.filter((item) => item.topic === topic);
  const at = same.findIndex((item) => item.slug === slug);
  return [...same.slice(at + 1), ...same.slice(0, at)].slice(0, count);
}

/** The ones before and after, going round at the ends. */
export function neighbours(kind: Kind, slug: string) {
  const items = ofKind(kind).some((item) => item.slug === slug) ? ofKind(kind) : libraryItems;
  const at = items.findIndex((item) => item.slug === slug);
  return { previous: items.at(at - 1), next: items[(at + 1) % items.length] };
}

/** The categories of a part, each with its components. Empty ones are left out. */
export const byTopic = (kind: Kind) =>
  topics
    .map((topic) => ({
      ...topic,
      items: ofKind(kind).filter((item) => item.topic === topic.value),
    }))
    .filter(({ items }) => items.length > 0);
