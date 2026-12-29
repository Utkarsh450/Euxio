import { useEffect, useState, type RefObject } from 'react';
import { boxIn, type Box } from '@/registry/core/box';

export interface Part {
  name: string;
  box: Box;
}

const partsIn = (frame: HTMLElement, attribute: string) => [
  ...frame.querySelectorAll<HTMLElement>(`[${attribute}]`),
];

export const findPart = (frame: HTMLElement | null, attribute: string, name: string) =>
  frame
    ? partsIn(frame, attribute).find((part) => part.getAttribute(attribute) === name)
    : undefined;

interface Parts {
  parts: readonly Part[];
  /** How large the design is. */
  room: { width: number; height: number };
}
const nothing: Parts = { parts: [], room: { width: 0, height: 0 } };

/** Every element with `attribute`, its name and where it is. It follows when the design changes. */
export function useParts(frame: RefObject<HTMLElement | null>, attribute: string): Parts {
  const [found, setFound] = useState(nothing);
  useEffect(() => {
    const root = frame.current;
    if (!root) return undefined;
    const sizes = new ResizeObserver(() => {
      setFound({
        parts: partsIn(root, attribute).map((part) => ({
          name: part.getAttribute(attribute) ?? '',
          box: boxIn(root, part.getBoundingClientRect()),
        })),
        room: { width: root.offsetWidth, height: root.offsetHeight },
      });
    });
    // Watching starts with a first look, so this also finds new parts.
    const watch = () => {
      sizes.disconnect();
      for (const element of [root, ...partsIn(root, attribute)]) sizes.observe(element);
    };
    const changes = new MutationObserver(watch);
    changes.observe(root, { childList: true, subtree: true });
    watch();
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, [frame, attribute]);
  return found;
}
