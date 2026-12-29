import { useHydrated } from '@/shared/lib/use-hydrated';
import { useEffect, useEffectEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { takeResult } from './account.config';
import { readHint } from './account.hint';
import { useAccountStore } from './account.store';

/** Finds out who is here, once per visit. Visitors who never logged in cause no request. */
export function useAccountSync() {
  const location = useLocation();
  const navigate = useNavigate();
  const start = useEffectEvent(() => {
    const { check, setProblem } = useAccountStore.getState();
    const { result, search } = takeResult(location.search);
    if (result) {
      void navigate(
        { pathname: location.pathname, search, hash: location.hash },
        { replace: true, preventScrollReset: true },
      );
    }
    if (result === 'failed' || result === 'suspended') setProblem(result);
    if (result === 'done' || readHint()) void check();
  });
  useEffect(() => start(), []);
}

/** The id of the person, null when nobody is logged in, undefined while that is not certain. */
export function useAccountId(): string | null | undefined {
  const hydrated = useHydrated();
  const id = useAccountStore(({ user, status }) => {
    if (user) return user.id;
    // With the hint but without an answer, the server is only out of reach.
    return status === 'checking' || readHint() ? undefined : null;
  });
  // The page is built ahead of time, when nobody can know who will read it.
  return hydrated ? id : undefined;
}

/** For pages that need to know who is here: whether that failed, and how to ask again. */
export function useAccountCheck() {
  const failed = useAccountStore(({ unreachable }) => unreachable);
  const check = useAccountStore((state) => state.check);
  const retry = (): void => {
    void check();
  };
  return { failed, retry };
}

export const useAccountName = () => useAccountStore(({ user }) => user?.name ?? '');

export const useIsAdmin = () => useAccountStore(({ user }) => user?.isAdmin === true);

/** Opens the login over the page, for things that need an account. */
export const useOpenLogin = () => {
  const setLoginOpen = useAccountStore((state) => state.setLoginOpen);
  return () => setLoginOpen(true);
};

export const useIsLoggedIn = () => useAccountStore(({ status }) => status === 'in');
