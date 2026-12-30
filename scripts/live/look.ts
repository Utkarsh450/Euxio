import type { LivePage } from './pages.ts';

const WAIT_FOR_ANSWER = 20_000;

/** Asks for one page. Returns what is wrong with it, or null. */
export async function look(
  site: string,
  { path, type, includes }: LivePage,
): Promise<string | null> {
  try {
    const answer = await fetch(new URL(path, site), {
      signal: AbortSignal.timeout(WAIT_FOR_ANSWER),
    });
    if (!answer.ok) return `${path} answered ${answer.status}`;
    const found = answer.headers.get('content-type') ?? 'nothing';
    if (!found.startsWith(type)) return `${path} is ${found}, not ${type}`;
    return (await answer.text()).includes(includes) ? null : `${path} does not include ${includes}`;
  } catch (error) {
    return `${path} did not answer: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** The commit that the live website was built from, or null when it does not say. */
export async function liveCommit(site: string): Promise<string | null> {
  try {
    const answer = await fetch(new URL('/version.json', site), {
      cache: 'no-store',
      signal: AbortSignal.timeout(WAIT_FOR_ANSWER),
    });
    const body: unknown = answer.ok ? await answer.json() : null;
    const isNamed = typeof body === 'object' && body !== null && 'commit' in body;
    return isNamed && typeof body.commit === 'string' ? body.commit : null;
  } catch {
    return null;
  }
}

interface Patience {
  tries: number;
  pause: number;
}

/** Asks again until it is true, or patience runs out. */
export async function waitUntil(
  isTrue: () => Promise<boolean>,
  { tries, pause }: Patience,
): Promise<boolean> {
  for (let left = tries; left > 0; left -= 1) {
    // oxlint-disable-next-line no-await-in-loop -- one question after another
    if (await isTrue()) return true;
    // oxlint-disable-next-line no-await-in-loop -- waits before the next one
    if (left > 1) await new Promise((resolve) => setTimeout(resolve, pause));
  }
  return false;
}
