import { describe, expect, it } from 'vitest';
import { showcaseItems } from './showcase.content';
import {
  byTopic,
  componentPath,
  kindPath,
  kinds,
  libraryItems,
  neighbours,
  ofKind,
  relatedTo,
  readKind,
  slugAt,
} from './showcase.library';

describe('the library', () => {
  it('holds every component once', () => {
    expect(libraryItems.map(({ slug }) => slug).toSorted()).toEqual(
      showcaseItems.map(({ slug }) => slug).toSorted(),
    );
    const parts = (['components', 'blocks', 'widgets'] as const).map((kind) => ofKind(kind).length);
    expect(parts.reduce((sum, size) => sum + size, 0)).toBe(libraryItems.length);
    for (const kind of kinds) expect(ofKind(kind).length).toBeGreaterThan(0);
  });

  it('finds others about the same topic', () => {
    for (const { slug, topic } of libraryItems) {
      const related = relatedTo(slug, 3);
      expect(related.length).toBeGreaterThan(0);
      expect(related.every((item) => item.topic === topic && item.slug !== slug)).toBe(true);
    }
  });

  it('gives each component an address that leads back to it', () => {
    for (const { slug } of libraryItems) expect(slugAt(componentPath(slug))).toBe(slug);
    expect(slugAt('/components/')).toBeNull();
    expect(slugAt('/components/dock/')).toBe('dock');
    expect(slugAt('/pricing')).toBeNull();
  });

  it('keeps the open component when it belongs to the part you choose', () => {
    expect(kindPath('blocks', 'huddle')).toBe('/components/huddle?show=blocks');
    expect(kindPath('blocks', 'dock')).toBe('/components?show=blocks');
    expect(kindPath('all')).toBe('/components');
    expect(kindPath('all', 'dock')).toBe('/components/dock');
  });

  it('sorts every part into categories, without an empty one', () => {
    for (const kind of kinds) {
      const topics = byTopic(kind);
      expect(topics.flatMap(({ items }) => items)).toEqual(ofKind(kind));
      expect(topics.every(({ items }) => items.length > 0)).toBe(true);
    }
    expect(byTopic('all')[0]?.label).toBe('AI agents');
  });

  it('shows everything for a part it does not know', () => {
    expect(readKind('blocks')).toBe('blocks');
    expect(readKind('nonsense')).toBe('all');
    expect(readKind(null)).toBe('all');
  });

  it('goes round at the ends, inside the part you are in', () => {
    const first = libraryItems[0]?.slug ?? '';
    const last = libraryItems.at(-1)?.slug ?? '';
    expect(neighbours('all', first).previous?.slug).toBe(last);
    expect(neighbours('all', last).next?.slug).toBe(first);
    expect(neighbours('blocks', 'huddle').next?.group).toBe('blocks');
    expect(neighbours('blocks', 'dock').next).toBeDefined();
  });
});
