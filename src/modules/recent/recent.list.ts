export const RECENT_STORAGE_KEY = 'recent-components';
const MOST = 10;

/** The newest first, each one once. */
export const visit = (slugs: readonly string[], slug: string): readonly string[] =>
  [slug, ...slugs.filter((other) => other !== slug)].slice(0, MOST);

/** What is in the browser can be old or broken. Keep what makes sense. */
export function parseRecent(value: unknown): readonly string[] {
  if (typeof value !== 'object' || value === null || !('slugs' in value)) return [];
  if (!Array.isArray(value.slugs)) return [];
  const slugs = value.slugs.filter((slug): slug is string => typeof slug === 'string');
  return [...new Set(slugs)].slice(0, MOST);
}
