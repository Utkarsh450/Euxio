import { accountRequest, apiUrl } from '@/modules/account';
import { addressOf } from '@/shared/lib/address';
import type { Draft, ReadyPicture, WaitingRequest } from './requests.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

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
    // A video takes a while on a slow connection.
    signal: AbortSignal.timeout(120_000),
  });

export async function sendRequest(
  { title, maker, makerUrl, mayShow }: Draft,
  { type, data, video }: ReadyPicture,
): Promise<void> {
  await send('/inspirations/requests', 'POST', {
    title,
    maker,
    makerUrl: addressOf(makerUrl) || null,
    mayShow,
    picture: { type, data },
    ...(video && { video: { type: video.type, data: video.data } }),
  });
}

export async function fetchWaiting(): Promise<WaitingRequest[]> {
  return (await getList('/inspirations/waiting')).flatMap(
    ({ slug, title, url, idea, by, byUrl, hasVideo }) =>
      typeof slug === 'string' && typeof title === 'string' && typeof by === 'string'
        ? [
            {
              slug,
              title,
              url: typeof url === 'string' && url.startsWith('https://') ? url : null,
              idea: typeof idea === 'string' ? idea : null,
              by,
              byUrl: typeof byUrl === 'string' && byUrl.startsWith('https://') ? byUrl : null,
              hasVideo: hasVideo === true,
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
export const videoUrl = (slug: string) =>
  `${apiUrl}/inspirations/${encodeURIComponent(slug)}/video`;
