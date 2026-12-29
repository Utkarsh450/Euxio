import { useEffect, useRef, useState } from 'react';
import { fakeRequest } from '@/registry/demo-kit';
import { changes, type ChangesName } from './agent-diff.demo.data';
import type { DiffFile, DiffStatus } from './agent-diff.types';

const fresh = (name: ChangesName): readonly DiffFile[] =>
  changes[name].map((change) => ({ ...change, status: 'waiting' }));

/** Sends every answer. With `fails`, the second half of the files gets lost on the first try. */
export function useReview(name: ChangesName, fails: boolean) {
  const [files, setFiles] = useState(() => fresh(name));
  /** One for all requests, because several can be on their way. */
  const requests = useRef(new AbortController());
  useEffect(() => {
    requests.current = new AbortController();
    return () => requests.current.abort();
  }, []);

  const update = (ids: readonly string[], next: (file: DiffFile, at: number) => DiffFile) =>
    setFiles((now) =>
      now.map((file) => {
        const at = ids.indexOf(file.id);
        return at < 0 ? file : next(file, at);
      }),
    );

  async function decide(ids: readonly string[], status: DiffStatus) {
    const { signal } = requests.current;
    const again = files.some(({ id, error }) => error !== undefined && ids.includes(id));
    update(ids, ({ error: _error, ...file }) => ({ ...file, pending: true }));
    try {
      await fakeRequest(signal, 500);
    } catch {
      return;
    }
    if (signal.aborted) return;
    update(ids, ({ pending: _pending, ...file }, at) =>
      fails && !again && at >= Math.floor(ids.length / 2)
        ? { ...file, error: 'Not saved. Please try again.' }
        : { ...file, status },
    );
  }

  function restart(next: ChangesName) {
    requests.current.abort();
    requests.current = new AbortController();
    setFiles(fresh(next));
  }

  return { files, decide, restart };
}
