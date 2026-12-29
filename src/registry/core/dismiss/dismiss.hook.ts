import { useEffect, useEffectEvent, type RefObject } from 'react';
import { playSound } from '@/registry/core/sound';

/** Closes a popup on Escape, or when a click or the focus goes somewhere else. */
export function useDismiss(
  open: boolean,
  root: RefObject<HTMLElement | null>,
  onDismiss: (reason: 'escape' | 'outside') => void,
) {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!open) return undefined;
    playSound('open');
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) dismiss('outside');
    };
    const focusMoved = (event: FocusEvent) => {
      // Pressing plain text inside the popup focuses the page around it. That is not leaving.
      const around = event.target instanceof Node && event.target.contains(root.current);
      if (!around) outside(event);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss('escape');
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', focusMoved);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', focusMoved);
      document.removeEventListener('keydown', escape);
    };
  }, [open, root]);
}
