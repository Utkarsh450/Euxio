import { useEffect, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { searchView } from './expanding-search.view';
import type { ExpandingSearchProps, SearchResult } from './expanding-search.types';

/** Waits for a pause in typing, then searches. Only the latest search counts. */
export function useSearch(onSearch: ExpandingSearchProps['onSearch'], delay: number) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<readonly SearchResult[] | null>(null);
  const { status, error, run, reset } = useAsyncAction();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function search(text: string) {
    const outcome = await run((signal) => onSearch(text, { signal }));
    if (outcome.ok) setResults(outcome.value);
  }

  return {
    query,
    results: results ?? [],
    view: searchView(query, status, results),
    error,
    busy: status === 'pending',
    change: (next: string) => {
      setQuery(next);
      clearTimeout(timer.current);
      reset();
      const text = next.trim();
      if (text) timer.current = setTimeout(() => void search(text), delay);
      else setResults(null);
    },
    retry: () => {
      setResults(null);
      void search(query.trim());
    },
  };
}
