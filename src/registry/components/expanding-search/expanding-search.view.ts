import type { AsyncStatus } from '@/registry/core/async-status';
import type { SearchResult } from './expanding-search.types';

type View = 'none' | 'loading' | 'error' | 'empty' | 'results';

/** What to show under the field. Old results stay while new ones load, so nothing flashes. */
export function searchView(
  query: string,
  status: AsyncStatus,
  results: readonly SearchResult[] | null,
): View {
  if (!query.trim()) return 'none';
  if (status === 'error') return 'error';
  if (results === null) return 'loading';
  return results.length > 0 ? 'results' : 'empty';
}

/** The next highlighted row. -1 means none, so the first arrow press lands on an end. */
export function moveActive(now: number, step: 1 | -1, count: number): number {
  if (count === 0) return -1;
  if (now < 0) return step === 1 ? 0 : count - 1;
  return (now + step + count) % count;
}
