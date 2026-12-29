import { create } from 'zustand';
import type { CommunityDesign, Counts, DesignsPage } from './inspirations.types';

interface InspirationsState {
  counts: Readonly<Record<string, Counts>>;
  /** Then there is nothing to wait for, and the cards show no numbers. */
  countsFailed: boolean;
  liked: readonly string[];
  /** What people asked for, the newest first. */
  designs: readonly CommunityDesign[];
  next: string | null;
  /** The one that an admin is changing. */
  editing: CommunityDesign | null;
  /** What an admin changed since the page was opened. Null stands for deleted. */
  changed: Readonly<Record<string, CommunityDesign | null>>;
  setEditing: (design: CommunityDesign | null) => void;
  showChange: (slug: string, design: CommunityDesign | null) => void;
  setCounts: (list: readonly (Counts & { slug: string })[]) => void;
  setCountsFailed: () => void;
  setLiked: (slugs: readonly string[]) => void;
  /** Shows a like, with the count that belongs to it. */
  showLike: (slug: string, liked: boolean, likes: number) => void;
  /** Starts the list again, or continues it. */
  addPage: (page: DesignsPage, start: boolean) => void;
}

const bySlug = (list: readonly (Counts & { slug: string })[]) =>
  Object.fromEntries(list.map(({ slug, likes, views }) => [slug, { likes, views }]));

export const useInspirationsStore = create<InspirationsState>()((set) => ({
  counts: {},
  countsFailed: false,
  liked: [],
  designs: [],
  next: null,
  editing: null,
  changed: {},
  setEditing: (editing) => set({ editing }),
  showChange: (slug, design) =>
    set(({ designs, changed }) => ({
      changed: { ...changed, [slug]: design },
      designs: designs.flatMap((one) => (one.slug === slug ? (design ?? []) : one)),
    })),
  setCounts: (list) => set(({ counts }) => ({ counts: { ...counts, ...bySlug(list) } })),
  setCountsFailed: () => set({ countsFailed: true }),
  setLiked: (liked) => set({ liked }),
  showLike: (slug, isLiked, likes) =>
    set(({ counts, liked }) => ({
      counts: { ...counts, [slug]: { views: counts[slug]?.views ?? 0, likes } },
      liked: isLiked ? [...new Set([slug, ...liked])] : liked.filter((one) => one !== slug),
    })),
  addPage: ({ designs, next }, start) =>
    set((now) => {
      const before = start ? [] : now.designs;
      // A new one may have moved the others to the next page meanwhile.
      const known = new Set(before.map(({ slug }) => slug));
      return {
        designs: [...before, ...designs.filter(({ slug }) => !known.has(slug))],
        next,
        counts: { ...now.counts, ...bySlug(designs) },
      };
    }),
}));
