import { useId, useRef, useState } from 'react';
import type { ToastMessage } from './toast.types';
import { playSound } from '@/registry/core/sound';

/** Keeps the list for a `ToastStack`. */
const soundOf = ({ tone }: Pick<ToastMessage, 'tone'>) =>
  tone === 'success' || tone === 'error' ? tone : 'open';

export function useToasts(initial: readonly ToastMessage[] = []) {
  const [toasts, setToasts] = useState(initial);
  const prefix = useId();
  const count = useRef(0);

  return {
    toasts,
    /** Returns an id for `update` and `dismiss`. */
    add: (toast: Omit<ToastMessage, 'id'>): string => {
      count.current += 1;
      const id = `${prefix}${count.current}`;
      playSound(soundOf(toast));
      setToasts((now) => [...now, { ...toast, id }]);
      return id;
    },
    /** Replaces a toast in place, for example when loading turns into success. */
    update: (id: string, toast: Omit<ToastMessage, 'id'>) => {
      playSound(soundOf(toast));
      setToasts((now) => now.map((item) => (item.id === id ? { ...toast, id } : item)));
    },
    dismiss: (id: string) => {
      setToasts((now) => now.filter((item) => item.id !== id));
    },
  };
}
