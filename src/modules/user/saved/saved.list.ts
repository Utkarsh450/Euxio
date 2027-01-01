import type { SavedChange, SavedData } from './saved.types';

export const SAVED_STORAGE_KEY = 'saved-components';

export const nothingSaved: SavedData = { slugs: [], owner: null, changes: [] };

const looksRight = (slug: unknown): slug is string =>
  typeof slug === 'string' && slug.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);

/** What is in the browser or comes from the server can be old or broken. Keep what makes sense. */
export function parseSlugs(value: unknown): readonly string[] {
  return Array.isArray(value) ? [...new Set(value.filter(looksRight))] : [];
}

function parseChanges(value: unknown): readonly SavedChange[] {
  if (!Array.isArray(value)) return [];
  const all = new Map<string, SavedChange>();
  for (const change of value) {
    if (typeof change !== 'object' || change === null) continue;
    const { slug, saved }: Record<string, unknown> = { ...change };
    if (looksRight(slug) && typeof saved === 'boolean') all.set(slug, { slug, saved });
  }
  return [...all.values()];
}

export function parseSaved(value: unknown): SavedData {
  if (typeof value !== 'object' || value === null) return nothingSaved;
  const { slugs, owner, changes }: Record<string, unknown> = { ...value };
  const person = typeof owner === 'string' ? owner : null;
  return {
    slugs: parseSlugs(slugs),
    owner: person,
    changes: person === null ? [] : parseChanges(changes),
  };
}

const apply = (slugs: readonly string[], { slug, saved }: SavedChange): readonly string[] => {
  if (!saved) return slugs.filter((other) => other !== slug);
  return slugs.includes(slug) ? slugs : [slug, ...slugs];
};

/** Saves it, or takes it back. With an owner it also becomes a change for the account. */
export function toggleSlug({ slugs, owner, changes }: SavedData, slug: string): SavedData {
  const change = { slug, saved: !slugs.includes(slug) };
  return {
    slugs: apply(slugs, change),
    owner,
    changes: owner === null ? [] : [...changes.filter((other) => other.slug !== slug), change],
  };
}

/** Gives the list to the person who is here now, or to nobody. */
export function handOver(data: SavedData, person: string | null): SavedData {
  if (data.owner === person) return data;
  // The list of someone who left must not reach the next person.
  if (data.owner !== null) return { ...nothingSaved, owner: person };
  // What was saved before the login joins the account.
  const changes = data.slugs.map((slug) => ({ slug, saved: true })).toReversed();
  return { ...data, owner: person, changes };
}

/** Takes over the list of the account, and keeps what changed here since `sent` left. */
export function receive(
  data: SavedData,
  sent: readonly SavedChange[],
  slugs: readonly string[],
): SavedData {
  const changes = data.changes.filter(
    ({ slug, saved }) => !sent.some((other) => other.slug === slug && other.saved === saved),
  );
  return { ...data, changes, slugs: changes.reduce(apply, slugs) };
}
