import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type RefObject } from 'react';
import { createPaintLoop } from '@/registry/core/canvas';
import { playSound } from '@/registry/core/sound';
import { newJelly, rests, shapeOf, wobble, type Hold } from './jelly-text.motion';

/** Writes the shape straight to each letter, so React does not render on every frame. */
export function useJelly(root: RefObject<HTMLElement | null>, text: string, softness: number) {
  const soft = useRef(softness);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    soft.current = softness;
  }, [softness]);

  useEffect(() => {
    const element = root.current;
    if (!element || !text || still) return undefined;
    const letters = [...element.querySelectorAll<HTMLElement>('[data-jelly]')];
    const row = letters.map(newJelly);
    let hold: (Hold & { id: number; x: number; y: number; height: number }) | null = null;

    const loop = createPaintLoop(element, (seconds) => {
      wobble(row, seconds, soft.current, hold);
      const calm = !hold && row.every(rests);
      for (const [at, letter] of letters.entries()) {
        const jelly = row[at];
        if (jelly) letter.style.transform = calm ? '' : shapeOf(jelly);
      }
      if (calm) row.splice(0, row.length, ...letters.map(newJelly));
      return !calm;
    });
    const events = new AbortController();
    const { signal } = events;
    const letterAt = (event: Event) =>
      letters.findIndex(
        (letter) => event.target instanceof Node && letter.parentElement?.contains(event.target),
      );

    element.addEventListener(
      'pointerover',
      (event) => {
        const jelly = row[letterAt(event)];
        if (!jelly || hold || event.pointerType !== 'mouse') return;
        // A mouse that passes gives a small push.
        jelly.tallSpeed -= 5.5;
        jelly.leanSpeed += Math.max(-6, Math.min(6, event.movementX * 0.7));
        loop.wake();
      },
      { signal },
    );
    element.addEventListener(
      'pointerdown',
      (event) => {
        const at = letterAt(event);
        const letter = letters[at];
        if (event.button !== 0 || hold || !letter) return;
        const { height } = letter.getBoundingClientRect();
        hold = {
          at,
          tall: -0.34,
          lean: 0,
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          height: Math.max(1, height),
        };
        element.setPointerCapture(event.pointerId);
        playSound('drop');
        loop.wake();
      },
      { signal },
    );
    element.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerId !== hold?.id) return;
        const up = (hold.y - event.clientY) / hold.height;
        const side = (event.clientX - hold.x) / hold.height;
        hold.tall = Math.max(
          -0.5,
          Math.min(1, up * 1.1 - 0.34 * Math.max(0, 1 - Math.abs(up) * 4)),
        );
        hold.lean = Math.max(-0.75, Math.min(0.75, side * 0.8));
      },
      { signal, passive: true },
    );
    const letGo = (event: PointerEvent) => {
      if (event.pointerId !== hold?.id) return;
      const jelly = row[hold.at];
      if (jelly) jelly.tallSpeed = -jelly.tall * 6;
      hold = null;
      playSound('pop');
      loop.wake();
    };
    element.addEventListener('pointerup', letGo, { signal });
    element.addEventListener('pointercancel', letGo, { signal });
    element.addEventListener('lostpointercapture', letGo, { signal });

    return () => {
      events.abort();
      loop.destroy();
      for (const letter of letters) letter.style.transform = '';
    };
  }, [root, text, still]);
}
