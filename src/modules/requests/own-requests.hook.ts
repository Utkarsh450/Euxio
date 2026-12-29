import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchOwn } from './requests.api';
import type { OwnRequest } from './requests.types';

/** Null while we wait for the first answer. */
type Own = readonly OwnRequest[] | null;

/** The requests of the person who is logged in. */
export function useOwnRequests(person: string | null | undefined) {
  const [requests, setRequests] = useState<Own>(null);
  const [failed, setFailed] = useState(false);
  /** Only the last answer counts, so nobody sees the list of someone else. */
  const turn = useRef(0);

  const reload = useCallback(() => {
    turn.current += 1;
    const mine = turn.current;
    fetchOwn().then(
      (answer) => {
        if (mine !== turn.current) return;
        setRequests(answer);
        setFailed(false);
      },
      () => {
        if (mine === turn.current) setFailed(true);
      },
    );
  }, []);

  useEffect(() => {
    if (!person) return undefined;
    reload();
    return () => {
      turn.current += 1;
      setRequests(null);
    };
  }, [person, reload]);

  function retry() {
    setFailed(false);
    reload();
  }

  return { requests, failed, reload, retry };
}
