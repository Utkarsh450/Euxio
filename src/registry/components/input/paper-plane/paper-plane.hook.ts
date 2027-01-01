import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import type { PaperPhase } from './paper-plane.motion';
import type { PaperPlaneProps } from './paper-plane.types';
import { playSound } from '@/registry/core/sound';

export function usePaperPlane(onSend: PaperPlaneProps['onSend']) {
  const [message, setMessage] = useState('');
  const [phase, setPhase] = useState<PaperPhase>('writing');
  const [folded, setFolded] = useState(false);
  const { status, error, run, reset } = useAsyncAction();
  const field = useRef<HTMLTextAreaElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  /** The focus must not get lost with the letter, nor be taken from another place. */
  const focusNext = useRef(false);

  // Takes off when the paper is folded and the message has arrived, in any order.
  if (phase === 'folding' && folded && status === 'success') setPhase('flying');

  useEffect(() => {
    if (phase === 'flying') playSound('whoosh');
  }, [phase]);

  useEffect(() => {
    if (!focusNext.current || (phase !== 'writing' && phase !== 'sent')) return;
    focusNext.current = false;
    (phase === 'sent' ? again : field).current?.focus({ preventScroll: true });
  }, [phase]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = message.trim();
    if (phase !== 'writing') return;
    if (!text) {
      field.current?.focus();
      return;
    }
    focusNext.current = true;
    setFolded(false);
    setPhase('folding');
    const { ok } = await run((signal) => onSend({ message: text, signal }));
    if (!ok) setPhase('writing');
  }

  return {
    message,
    setMessage,
    phase,
    error,
    field,
    again,
    send: (event: FormEvent) => void send(event),
    onFolded: () => setFolded(true),
    onFlown: () => {
      setMessage('');
      setPhase('sent');
    },
    restart: () => {
      focusNext.current = true;
      reset();
      setPhase('writing');
    },
  };
}
