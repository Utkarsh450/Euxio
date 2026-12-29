import { useRef, useState } from 'react';
import { useKeepFocus } from '@/registry/core/keep-focus';

type Step = 'decide' | 'edit' | 'reject';

/** Which part is open. */
export function useApprovalStep(waiting: boolean) {
  const root = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState<Step>('decide');
  useKeepFocus(root);
  // Once it is decided somewhere else, an open field has nothing left to do.
  return { root, step: waiting ? chosen : 'decide', setStep: setChosen } as const;
}
