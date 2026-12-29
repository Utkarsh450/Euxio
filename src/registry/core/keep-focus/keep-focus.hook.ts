import { useEffect, useRef, type RefObject } from 'react';

/** When a button people used goes away, the focus goes to the card and not to the top of the page. */
export function useKeepFocus(root: RefObject<HTMLElement | null>) {
  const had = useRef(false);

  useEffect(() => {
    const card = root.current;
    if (!card) return undefined;
    const note = () => {
      had.current = card.contains(document.activeElement);
    };
    // A click elsewhere ends it. A button that was taken away does not.
    const leave = ({ target }: FocusEvent) => {
      queueMicrotask(() => {
        if (target instanceof Node && target.isConnected) note();
      });
    };
    card.addEventListener('focusin', note);
    card.addEventListener('focusout', leave);
    return () => {
      card.removeEventListener('focusin', note);
      card.removeEventListener('focusout', leave);
    };
  }, [root]);

  // After every change, because the owner can also take something away.
  useEffect(() => {
    if (!had.current || document.activeElement !== document.body) return;
    root.current?.focus({ preventScroll: true });
  });
}
