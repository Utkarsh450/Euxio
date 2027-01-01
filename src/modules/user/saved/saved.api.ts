import { accountRequest } from '@/modules/user/account';
import { parseSlugs } from './saved.list';
import type { SavedChange } from './saved.types';

/** Sends the changes and returns the whole list of the account. */
export async function sendChanges(changes: readonly SavedChange[]): Promise<readonly string[]> {
  const response = await accountRequest('/saved', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ changes }),
    // Arrives even when the page is closed right after a click.
    keepalive: true,
  });
  const answer: unknown = await response.json();
  if (typeof answer !== 'object' || answer === null || !('slugs' in answer)) {
    throw new Error('The answer has no list');
  }
  return parseSlugs(answer.slugs);
}
