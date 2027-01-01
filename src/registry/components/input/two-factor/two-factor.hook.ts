import { useEffect, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { toCode } from '@/registry/core/digits';
import { useOpen } from '@/registry/core/open-state';
import { playSound } from '@/registry/core/sound';
import { DIGITS, type Step } from './two-factor.layout';
import type { TwoFactorProps } from './two-factor.types';

interface Options {
  on: boolean | undefined;
  defaultOn: boolean;
  onOnChange: ((on: boolean) => void) | undefined;
  onVerify: TwoFactorProps['onVerify'];
}

/** Scan, then type the code, then it is on. */
export function useTwoFactor({ on: wanted, defaultOn, onOnChange, onVerify }: Options) {
  const [on, setOn] = useOpen(wanted, defaultOn, onOnChange);
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState('');
  const { status, error, run, reset } = useAsyncAction();
  const step: Step = on ? 'on' : typing ? 'code' : 'scan';

  const field = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const before = useRef(step);
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    // The part that had the focus is gone. The title is read out, and Enter does nothing there.
    (step === 'code' ? field.current : title.current)?.focus({ preventScroll: true });
  }, [step]);

  function startOver() {
    reset();
    setCode('');
    setTyping(false);
  }

  return {
    step,
    code,
    error,
    checking: status === 'pending',
    /** The wrong digits stay for a moment, until the first new one. */
    wrong: status === 'error',
    field,
    title,
    start: () => {
      setTyping(true);
      playSound('whoosh');
    },
    back: () => {
      startOver();
      playSound('off');
    },
    turnOff: () => {
      startOver();
      setOn(false);
      playSound('off');
    },
    async type(text: string) {
      if (status === 'pending') return;
      const next = toCode(text, DIGITS);
      if (next.length > code.length) playSound('tick', next.length);
      setCode(next);
      if (next.length < DIGITS) {
        if (status === 'error' && next) reset();
        return;
      }
      const { ok } = await run((signal) => onVerify(next, { signal }));
      setCode((now) => (now === next ? '' : now));
      if (!ok) return;
      playSound('success');
      setTyping(false);
      setOn(true);
    },
  };
}
