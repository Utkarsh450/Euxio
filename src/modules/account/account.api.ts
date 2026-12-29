import { apiUrl } from './account.config';
import type { AccountUser } from './account.types';

export class ResponseError extends Error {
  readonly status: number;
  /** The short name of what went wrong, when our server says it. */
  readonly code: string | null;

  constructor(status: number, code: string | null = null) {
    super(`The server answered ${status}`);
    this.name = 'ResponseError';
    this.status = status;
    this.code = code;
  }
}

/** Reads `{ error: { code } }`. Anything else counts as no code. */
async function readCode(response: Response): Promise<string | null> {
  const answer: unknown = await response.json().catch(() => null);
  if (typeof answer !== 'object' || answer === null || !('error' in answer)) return null;
  const { error } = answer;
  if (typeof error !== 'object' || error === null || !('code' in error)) return null;
  return typeof error.code === 'string' ? error.code : null;
}

export const ask = async (path: string, init: RequestInit = {}) => {
  const response = await fetch(`${apiUrl}${path}`, {
    credentials: 'include',
    signal: AbortSignal.timeout(8000),
    ...init,
  });
  if (!response.ok) throw new ResponseError(response.status, await readCode(response));
  return response;
};

/** Trusts nothing: the answer must look like a person, or it counts as nobody. */
export function readUser(answer: unknown): AccountUser | null {
  if (typeof answer !== 'object' || answer === null || !('user' in answer)) return null;
  const { user } = answer;
  if (typeof user !== 'object' || user === null) return null;
  if (!('id' in user && 'name' in user && 'email' in user && 'avatarUrl' in user)) return null;
  const { id, name, email, avatarUrl } = user;
  if (typeof id !== 'string' || typeof name !== 'string' || typeof email !== 'string') return null;
  return {
    id,
    name,
    email,
    avatarUrl: typeof avatarUrl === 'string' ? avatarUrl : null,
    isAdmin: 'role' in user && user.role === 'admin',
  };
}

export const fetchUser = async () => readUser(await (await ask('/auth/me')).json());

export async function endSession(): Promise<void> {
  await ask('/auth/logout', { method: 'POST' });
}

export const isReachable = async () =>
  ask('/health').then(
    () => true,
    () => false,
  );

/** Leaves the website. */
export const leaveFor = (url: string) => window.location.assign(url);
