import { accountRequest, apiUrl } from '@/modules/account';
import type { Counts, CommunityDesign, DesignChange, DesignsPage } from './inspirations.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;
const listIn = (answer: unknown, name: string): unknown[] => {
  const list = isRecord(answer) ? answer[name] : null;
  if (!Array.isArray(list)) throw new Error(`The answer has no ${name}`);
  return list;
};

function readCounts(value: unknown): (Counts & { slug: string })[] {
  if (!isRecord(value)) return [];
  const { slug, likes, views } = value;
  return typeof slug === 'string' && isCount(likes) && isCount(views)
    ? [{ slug, likes, views }]
    : [];
}

function readDesign(value: unknown): (CommunityDesign & Counts)[] {
  if (!isRecord(value)) return [];
  const { title, url, idea, by, byUrl, hasVideo } = value;
  const isText = [title, by].every((text) => typeof text === 'string');
  if (!isText) return [];
  return readCounts(value).map((counts) => ({
    ...counts,
    title: String(title),
    // The address becomes a link, so it has to be one that is safe to follow.
    url: typeof url === 'string' && url.startsWith('https://') ? url : null,
    idea: typeof idea === 'string' ? idea : null,
    by: String(by),
    byUrl: typeof byUrl === 'string' && byUrl.startsWith('https://') ? byUrl : null,
    hasVideo: hasVideo === true,
  }));
}

/** Trusts nothing: leaves out what does not look like a design. */
export const readPage = (answer: unknown): DesignsPage => ({
  designs: listIn(answer, 'designs').flatMap(readDesign),
  next: isRecord(answer) && typeof answer['next'] === 'string' ? answer['next'] : null,
});

const get = async (path: string): Promise<unknown> => (await accountRequest(path)).json();

export const fetchDesigns = async (cursor?: string) =>
  readPage(
    await get(`/inspirations${cursor ? `?${new URLSearchParams({ cursor }).toString()}` : ''}`),
  );

export async function fetchDesign(slug: string): Promise<CommunityDesign & Counts> {
  const [design] = readDesign(await get(`/inspirations/${encodeURIComponent(slug)}`));
  if (!design) throw new Error('The answer has no design');
  return design;
}

export const fetchTeam = async () =>
  listIn(await get('/inspirations/team'), 'counts').flatMap(readCounts);

export const fetchLiked = async () =>
  listIn(await get('/inspirations/liked'), 'slugs').filter((slug) => typeof slug === 'string');

/** Returns how many people like it now. */
export async function sendLike(slug: string, liked: boolean): Promise<number> {
  const path = `/inspirations/${encodeURIComponent(slug)}/like`;
  const response = await accountRequest(path, { method: liked ? 'PUT' : 'DELETE' });
  const answer: unknown = await response.json();
  if (!isRecord(answer) || !isCount(answer['likes'])) throw new Error('The answer has no count');
  return answer['likes'];
}

export async function sendViews(slugs: readonly string[]): Promise<void> {
  await accountRequest('/inspirations/views', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slugs }),
    // Arrives even when people leave right after looking.
    keepalive: true,
  });
}

const pathOf = (slug: string) => `/inspirations/${encodeURIComponent(slug)}`;

/** Only for admins. The server checks it too. */
export async function changeDesign(
  slug: string,
  { title, url, idea, by, byUrl }: DesignChange,
): Promise<void> {
  await accountRequest(pathOf(slug), {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title, url, idea, maker: by, makerUrl: byUrl }),
  });
}

/** For good. Only for admins, like the one above. */
export async function deleteDesign(slug: string): Promise<void> {
  await accountRequest(pathOf(slug), { method: 'DELETE' });
}

export const pictureUrl = (slug: string) =>
  `${apiUrl}/inspirations/${encodeURIComponent(slug)}/picture`;
export const videoUrl = (slug: string) =>
  `${apiUrl}/inspirations/${encodeURIComponent(slug)}/video`;
