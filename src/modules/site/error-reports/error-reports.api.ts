import { accountRequest, apiUrl } from '@/modules/user/account';
import type { KnownError, KnownErrors, Report } from './error-reports.types';

/** Nobody waits for the answer, and a failure here must not become the next report. */
export async function sendReport(report: Report): Promise<void> {
  await fetch(`${apiUrl}/errors`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(report),
    // It says nothing about the person, so it goes without their login.
    credentials: 'omit',
    // Arrives even when people leave a broken page at once.
    keepalive: true,
  }).catch(() => {});
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const textOrNull = (value: unknown) => (typeof value === 'string' ? value : null);

/** Trusts nothing: leaves out what does not look like a problem. */
function readError(value: unknown): KnownError[] {
  if (!isRecord(value)) return [];
  const { id, source, message, path, times, lastSeenAt } = value;
  if (typeof id !== 'string' || typeof message !== 'string' || typeof path !== 'string') return [];
  if (typeof times !== 'number' || typeof lastSeenAt !== 'string') return [];
  return [
    {
      id,
      message,
      path,
      times,
      lastSeenAt,
      source: source === 'server' ? 'server' : 'website',
      stack: textOrNull(value['stack']),
      device: textOrNull(value['device']),
    },
  ];
}

export async function fetchErrors(cursor?: string): Promise<KnownErrors> {
  const query = cursor ? `?${new URLSearchParams({ cursor }).toString()}` : '';
  const answer: unknown = await (await accountRequest(`/errors${query}`)).json();
  if (!isRecord(answer) || !Array.isArray(answer['errors'])) {
    throw new Error('The answer has no errors');
  }
  return { errors: answer['errors'].flatMap(readError), next: textOrNull(answer['next']) };
}

export async function removeError(id: string): Promise<void> {
  await accountRequest(`/errors/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
