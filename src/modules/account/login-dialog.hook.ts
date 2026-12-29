import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { isReachable, leaveFor } from './account.api';
import { loginUrl } from './account.config';
import { useAccountStore } from './account.store';
import type { LoginResult } from './account.types';
import { listenForLogin, openLoginWindow } from './account.window';

/** `waiting` is while people are in the Google window, and `entering` when they come back. */
type Step = 'ready' | 'waiting' | 'entering';

/** Looks early, so nobody ends on the error page of the browser. */
async function look() {
  const reachable = await isReachable();
  const { loginOpen, setProblem } = useAccountStore.getState();
  if (loginOpen) setProblem(reachable ? null : 'unavailable');
}

export function useLoginDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const { pathname, search, hash } = useLocation();
  const [step, setStep] = useState<Step>('ready');
  const open = useAccountStore((state) => state.loginOpen);
  // While it is closed, the message on the page says it.
  const problem = useAccountStore((state) => (state.loginOpen ? state.problem : null));
  const setProblem = useAccountStore((state) => state.setProblem);
  const setLoginOpen = useAccountStore((state) => state.setLoginOpen);

  const finish = useEffectEvent(async (result: LoginResult) => {
    if (result !== 'done') {
      setStep('ready');
      setProblem(result === 'cancelled' ? null : result);
      return;
    }
    setStep('entering');
    await useAccountStore.getState().check();
    setStep('ready');
    if (useAccountStore.getState().user) setLoginOpen(false);
    else setProblem('unavailable');
  });

  useEffect(() => {
    if (open) {
      ref.current?.showModal();
      void look();
    } else if (ref.current?.open) ref.current.close();
  }, [open]);

  // Also after the dialog was closed, because the Google window may still be open.
  useEffect(() => listenForLogin((result) => void finish(result)), []);

  // Back on this page without a result: the Google window was closed or left behind.
  useEffect(() => {
    const comeBack = () => setStep((now) => (now === 'waiting' ? 'ready' : now));
    window.addEventListener('focus', comeBack);
    return () => window.removeEventListener('focus', comeBack);
  }, []);

  function proceed() {
    if (problem === 'unavailable') {
      void look();
      return;
    }
    setProblem(null);
    if (openLoginWindow()) setStep('waiting');
    else leaveFor(loginUrl(`${pathname}${search}${hash}`));
  }

  return { ref, step, problem, proceed, close: () => setLoginOpen(false) };
}
