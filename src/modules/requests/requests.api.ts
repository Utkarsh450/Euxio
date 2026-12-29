import { accountRequest, apiUrl } from '@/modules/account';
import { addressOf } from './requests.check';
import type { Draft, OwnRequest, ReadyPicture, WaitingRequest } from './requests.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const states: readonly OwnRequest['status'][] = ['pending', 'approved', 'declined'];

async function getList(path: string): Promise<Record<string, unknown>[]> {
  const answer: unknown = await (await accountRequest(path)).json();
  const list = isRecord(answer) ? answer['requests'] : null;
  if (!Array.isArray(list)) throw new Error('The answer has no requests');
  return list.filter(isRecord);
}
const send = async (path: string, method: string, body: unknown) =>
  accountRequest(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    // A picture takes a while on a slow connection.
    signal: AbortSignal.timeout(30_000),
  });

export async function sendRequest(
  { title, url, idea, maker, makerUrl, mayShow }: Draft,
  { type, data }: ReadyPicture,
): Promise<void> {
  await send('/inspirations/requests', 'POST', {
    title,
    url: addressOf(url),
    idea,
    maker,
    makerUrl: addressOf(makerUrl) || null,
    mayShow,
    picture: { type, data },
  });
}

export async function fetchOwn(): Promise<OwnRequest[]> {
  return (await getList('/inspirations/requests')).flatMap(({ slug, title, status, reason }) => {
    const state = states.find((known) => known === status);
    if (typeof slug !== 'string' || typeof title !== 'string' || !state) return [];
    return [{ slug, title, status: state, reason: typeof reason === 'string' ? reason : null }];
  });
}

export async function fetchWaiting(): Promise<WaitingRequest[]> {
  return (await getList('/inspirations/waiting')).flatMap(({ slug, title, url, idea, by, byUrl }) =>
    typeof slug === 'string' &&
    typeof title === 'string' &&
    typeof url === 'string' &&
    url.startsWith('https://') &&
    typeof idea === 'string' &&
    typeof by === 'string'
      ? [
          {
            slug,
            title,
            url,
            idea,
            by,
            byUrl: typeof byUrl === 'string' && byUrl.startsWith('https://') ? byUrl : null,
          },
        ]
      : [],
  );
}

/** Approves without a reason, declines with one. */
export async function sendDecision(slug: string, reason?: string): Promise<void> {
  await send(
    `/inspirations/${encodeURIComponent(slug)}`,
    'PATCH',
    reason === undefined ? { decision: 'approve' } : { decision: 'decline', reason },
  );
}

export const pictureUrl = (slug: string) =>
  `${apiUrl}/inspirations/${encodeURIComponent(slug)}/picture`;
