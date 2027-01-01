import { useEffect, useState } from 'react';
import { loadSource } from './component-page.source';
import type { SourceState } from './component-page.types';

/** The code and the props of one component. Use a `key`, so another component starts fresh. */
export function useComponentSource(slug: string) {
  const [state, setState] = useState<SourceState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    loadSource(slug, request.signal).then(
      (source) => setState({ status: 'ready', source }),
      () => {
        if (!request.signal.aborted) setState({ status: 'failed' });
      },
    );
    return () => request.abort();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- another attempt loads again
  }, [slug, attempt]);

  return {
    state,
    retry: () => {
      setState({ status: 'loading' });
      setAttempt((count) => count + 1);
    },
  };
}
