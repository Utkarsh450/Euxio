import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ChangeEvent } from 'react';
import { REAL, tryOut, type TryOutKind } from './try-out';

/** Long enough that a slider is let go, or stands still, before the demo answers. */
const PAUSE = 280;

/**
 * Some settings only show while a pointer is on the demo. After a change the demo shows itself
 * in use, so the change is there to see. Colors are in sight anyway and don't need it.
 */
export function useTryOut(kind: TryOutKind | undefined, settings: HTMLElement | null) {
  const stage = useRef<HTMLDivElement>(null);
  const running = useRef<{ timer?: ReturnType<typeof setTimeout>; stop?: () => void }>({});
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const now = running.current;
    const node = stage.current;
    // Whoever is quicker than the pause does not need the demo to show itself.
    const giveWay = ({ isTrusted }: Event) => {
      if (isTrusted) clearTimeout(now.timer);
    };
    for (const type of REAL) node?.addEventListener(type, giveWay, true);
    return () => {
      for (const type of REAL) node?.removeEventListener(type, giveWay, true);
      clearTimeout(now.timer);
      now.stop?.();
    };
  }, []);

  /** The settings are drawn elsewhere on the page, but their events still pass through here. */
  function onChange({ target }: ChangeEvent<HTMLDivElement>) {
    if (!kind || still || !settings?.contains(target)) return;
    if (target.closest('[data-colors]')) return;
    const now = running.current;
    clearTimeout(now.timer);
    now.stop?.();
    now.timer = setTimeout(() => {
      if (stage.current) now.stop = tryOut(stage.current, kind);
    }, PAUSE);
  }

  return { stage, onChange };
}
