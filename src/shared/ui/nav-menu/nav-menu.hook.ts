import { useEffect, useRef, useState, type PointerEvent } from 'react';

/** Passing over the button on the way elsewhere should not open the menu. */
const OPEN_AFTER = 90;
/** Enough time to move from the button to a link, also a little crooked. */
const CLOSE_AFTER = 180;

/**
 * Opens on hover, click and keyboard. A click on a menu that hover just opened keeps it open,
 * because people often do both at once.
 */
export function useNavMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const byHover = useRef(false);

  function change(next: boolean, hovering = false) {
    clearTimeout(timer.current);
    byHover.current = next && hovering;
    setOpen(next);
  }
  function hover(event: PointerEvent, next: boolean) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    if (next === open) return;
    // A menu that was clicked open stays until you click elsewhere.
    if (!next && !byHover.current) return;
    timer.current = window.setTimeout(() => change(next, true), next ? OPEN_AFTER : CLOSE_AFTER);
  }
  function press() {
    if (open && byHover.current) byHover.current = false;
    else change(!open);
  }

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return undefined;
    const onLeave = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onLeave);
    document.addEventListener('focusin', onLeave);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('focusin', onLeave);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return {
    open,
    root,
    trigger,
    press,
    close: () => change(false),
    onPointerEnter: (event: PointerEvent) => hover(event, true),
    onPointerLeave: (event: PointerEvent) => hover(event, false),
  };
}
