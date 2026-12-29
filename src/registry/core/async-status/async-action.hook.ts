import { useEffect, useRef, useState } from 'react';
import type { AsyncStatus } from './async-status.types';
import { playSound } from '@/registry/core/sound';

interface AsyncState {
  status: AsyncStatus;
  error: string | null;
}

type Outcome<Value> = { ok: true; value: Value } | { ok: false };

const idle: AsyncState = { status: 'idle', error: null };

/** Runs one action at a time. A new run, a reset or leaving the page cancels the old one. */
export function useAsyncAction() {
  const [state, setState] = useState(idle);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function run<Value>(
    action: (signal: AbortSignal) => Value | Promise<Value>,
  ): Promise<Outcome<Value>> {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState({ status: 'pending', error: null });
    try {
      const value = await action(current.signal);
      if (current.signal.aborted) return { ok: false };
      setState({ status: 'success', error: null });
      return { ok: true, value };
    } catch (error) {
      if (!current.signal.aborted) {
        playSound('error');
        const message = error instanceof Error ? error.message : '';
        setState({ status: 'error', error: message || 'Something went wrong. Try again.' });
      }
      return { ok: false };
    }
  }

  function reset() {
    controller.current?.abort();
    setState(idle);
  }

  return { ...state, run, reset };
}
