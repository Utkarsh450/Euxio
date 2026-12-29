import type { ComponentPropsWithRef } from 'react';

export interface SearchResult {
  id: string;
  label: string;
  /** A second line, for example where it was found. */
  detail?: string;
}

export interface ExpandingSearchProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onSelect'
> {
  /** Finds results. An older search is cancelled through `signal` when the text changes. */
  onSearch: (
    query: string,
    options: { signal: AbortSignal },
  ) => readonly SearchResult[] | Promise<readonly SearchResult[]>;
  onSelect: (result: SearchResult) => void;
  label?: string;
  placeholder?: string;
  /** Milliseconds to wait after typing. */
  delay?: number;
}
