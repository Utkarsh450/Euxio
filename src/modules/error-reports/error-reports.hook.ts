import { useEffect, useState } from 'react';
import { fetchErrors, removeError } from './error-reports.api';
import { reportError } from './error-reports.send';
import type { KnownError } from './error-reports.types';

/** Reports what an error page shows. Null when there is nothing to report. */
export function useErrorReport(error: unknown) {
  useEffect(() => {
    if (error !== null) reportError(error);
  }, [error]);
}

interface ListState {
  /** Null while we wait for the first answer. */
  errors: readonly KnownError[] | null;
  next: string | null;
  failed: boolean;
}
const waiting: ListState = { errors: null, next: null, failed: false };

const readFirst = async (): Promise<ListState> =>
  fetchErrors().then(
    (page) => ({ ...page, failed: false }),
    () => ({ ...waiting, failed: true }),
  );

/** The list of the admin, page by page. */
export function useErrorList() {
  const [list, setList] = useState(waiting);
  const [message, setMessage] = useState('');
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    let isHere = true;
    void readFirst().then((first) => isHere && setList(first));
    return () => {
      isHere = false;
    };
  }, []);

  async function more() {
    if (!list.next) return;
    setIsLoadingMore(true);
    setMessage('');
    try {
      const page = await fetchErrors(list.next);
      setList(({ errors, failed }) => {
        const known = new Set(errors?.map(({ id }) => id));
        // One that happened again meanwhile has moved, and must not appear twice.
        const fresh = page.errors.filter(({ id }) => !known.has(id));
        return { errors: [...(errors ?? []), ...fresh], next: page.next, failed };
      });
    } catch {
      setMessage('The next ones didn’t load. Please try again.');
    }
    setIsLoadingMore(false);
  }

  /** True when it is gone. */
  async function fix({ id }: KnownError): Promise<boolean> {
    try {
      await removeError(id);
      setList((now) => ({ ...now, errors: now.errors?.filter((one) => one.id !== id) ?? null }));
      setMessage('Removed. If it happens again, it comes back as new.');
      return true;
    } catch {
      setMessage('That didn’t work. Please try again.');
      return false;
    }
  }

  async function retry() {
    setList(waiting);
    setList(await readFirst());
  }

  return { ...list, message, isLoadingMore, more, fix, retry };
}
