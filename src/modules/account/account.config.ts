import type { AccountProblem, LoginResult } from './account.types';

/** Where our server runs. Empty means that this copy of the website has none. */
export const apiUrl: string =
  import.meta.env['VITE_API_URL'] ?? (import.meta.env.DEV ? 'http://localhost:4100' : '');

export const problems: Record<AccountProblem, string> = {
  failed: 'The login didn’t work. Please try again.',
  suspended: 'This account is suspended, so you can’t log in with it.',
  unavailable: 'Login isn’t reachable right now. Please try again in a moment.',
  logout: 'You are still logged in, because the server didn’t answer. Please try again.',
};

export const loginUrl = (returnTo: string) =>
  `${apiUrl}/auth/google?${new URLSearchParams({ returnTo }).toString()}`;

const results: readonly LoginResult[] = ['done', 'cancelled', 'failed', 'suspended'];

/** The result of a login, or null for anything else. */
export const readResult = (value: unknown): LoginResult | null =>
  results.find((result) => result === value) ?? null;

/** Takes the result of the login out of an address, so a reload or a shared link does not repeat it. */
export function takeResult(search: string) {
  const params = new URLSearchParams(search);
  const result = readResult(params.get('login'));
  params.delete('login');
  const rest = params.toString();
  return { result, search: rest ? `?${rest}` : '' };
}
