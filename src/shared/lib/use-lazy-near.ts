import { lazy, useEffect, useRef, useState, type ComponentType } from 'react';

/**
 * A small lead is enough: the finished HTML is on screen meanwhile, and with more the first row
 * below the fold would count as near on every computer.
 */
const AHEAD = '100px 0px';
const isBrowser = typeof document !== 'undefined';

function createLazy<Props>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const gate = { open: () => {} };
  const opened = new Promise<void>((resolve) => {
    gate.open = resolve;
  });
  // The finished HTML has it already. In the browser it waits, and React leaves that HTML as it is.
  const Part = lazy(async () => {
    if (isBrowser) await opened;
    return load();
  });
  return { gate, Part };
}

/**
 * Like `lazy`, but downloads the component only once the element with `ref` comes near the screen.
 * Draw `Part` inside a `Suspense`, in a component kept with `memo`: drawing it again before its
 * code is there would remove what the page already shows.
 */
export function useLazyNear<Props>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ gate, Part }] = useState(() => createLazy(load));

  useEffect(() => {
    if (!ref.current) return undefined;
    const view = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        gate.open();
        view.disconnect();
      },
      { rootMargin: AHEAD },
    );
    view.observe(ref.current);
    return () => view.disconnect();
  }, [gate]);

  return { ref, Part };
}
