import { animate, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Makes a picked emoji travel from the picker to its place in the row. */
export function useEmojiFlight(row: RefObject<HTMLElement | null>, latest: unknown) {
  const flight = useRef<{ emoji: string; from: DOMRect } | null>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const current = flight.current;
    flight.current = null;
    if (!current || reducedMotion) return;
    const target = Array.from(
      row.current?.querySelectorAll<HTMLElement>('[data-emoji]') ?? [],
    ).find((node) => node.dataset['emoji'] === current.emoji);
    if (!target) return;
    const to = target.getBoundingClientRect();
    animate(
      target,
      {
        x: [current.from.x - to.x, 0],
        y: [current.from.y - to.y, 0],
        scale: [1.4, 1],
        rotate: [-14, 0],
      },
      { type: 'spring', bounce: 0.35, visualDuration: 0.42 },
    );
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- runs once the row has changed
  }, [latest, reducedMotion, row]);

  return (emoji: string, source: Element) => {
    flight.current = { emoji, from: source.getBoundingClientRect() };
  };
}
