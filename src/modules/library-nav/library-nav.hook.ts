import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Scrolls the list, and only the list, until the open entry is in view. A new `listed` means
 * other entries, so the list starts at the top again.
 */
export function useCurrentInView<Element extends HTMLElement>(listed: string) {
  const list = useRef<Element>(null);
  const { pathname } = useLocation();
  const before = useRef(listed);

  useEffect(() => {
    const frame = list.current;
    const current = frame?.querySelector('[aria-current="page"]');
    const isOther = before.current !== listed;
    before.current = listed;
    if (frame && isOther) frame.scrollTop = 0;
    if (!frame || !current) return;
    const outer = frame.getBoundingClientRect();
    const inner = current.getBoundingClientRect();
    if (inner.top >= outer.top && inner.bottom <= outer.bottom) return;
    frame.scrollTop += inner.top - outer.top - outer.height / 3;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- runs on every new page and list
  }, [pathname, listed]);

  return list;
}
