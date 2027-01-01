import { useEffect, useState, type RefObject } from 'react';
import { findPart } from '@/registry/core/parts';
import type { Reading } from './type-lens.logic';
import { readType } from './type-lens.read';

/** Reads the chosen text, and again when the design or the theme of the page changes. */
export function useReading(
  frame: RefObject<HTMLElement | null>,
  name: string | undefined,
): Reading | null {
  const [reading, setReading] = useState<Reading | null>(null);
  useEffect(() => {
    if (name === undefined) return undefined;
    let next = 0;
    const read = () => {
      cancelAnimationFrame(next);
      next = requestAnimationFrame(() => {
        const element = findPart(frame.current, 'data-type', name);
        setReading(element ? readType(element) : null);
      });
    };
    read();
    const theme = new MutationObserver(read);
    theme.observe(document.documentElement, { attributes: true });
    const design = new MutationObserver(read);
    if (frame.current)
      design.observe(frame.current, {
        attributes: true,
        attributeFilter: ['class', 'style'],
        childList: true,
        subtree: true,
      });
    const system = matchMedia('(prefers-color-scheme: dark)');
    system.addEventListener('change', read);
    return () => {
      cancelAnimationFrame(next);
      theme.disconnect();
      design.disconnect();
      system.removeEventListener('change', read);
    };
  }, [frame, name]);
  return reading;
}
