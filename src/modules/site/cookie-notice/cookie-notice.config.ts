import type { CookieChoice } from './cookie-notice.types';

export const COOKIE_STORAGE_KEY = 'site-cookie-choice';

/** Anything unknown counts as undecided, never as a yes. */
export function parseCookieChoice(value: unknown): CookieChoice | null {
  return value === 'accepted' || value === 'declined' ? value : null;
}
