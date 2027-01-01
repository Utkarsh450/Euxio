import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type RefObject } from 'react';
import { createPaintLoop } from '@/registry/core/canvas';
import { awayFrom, circling, paceOf, swingBack, type Spot } from './echo-text.motion';

interface EchoOptions {
  depth: number;
  idle: boolean;
}

/** The kick of a tap. */
const KICK = 26;

/** Writes the place straight to each echo, so React does not render on every frame. */
export function useEcho(root: RefObject<HTMLElement | null>, count: number, options: EchoOptions) {
  const { depth, idle } = options;
  const latest = useRef(options);
  const wake = useRef<() => void>(undefined);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = { depth, idle };
    wake.current?.();
  }, [depth, idle]);

  useEffect(() => {
    const element = root.current;
    if (!element || count === 0) return undefined;
    const echoes = [...element.querySelectorAll<HTMLElement>('[data-echo]')];
    // The slow circle starts at the same place, so nothing jumps when it begins.
    const rest = circling(0.9);
    const spots: Spot[] = echoes.map(() => ({ ...rest }));
    let pointer: Spot | null = null;
    let time = 0.9;
    let wide = { value: 1, speed: 0 };

    function place() {
      for (const [at, echo] of echoes.entries()) {
        const { x, y } = spots[at] ?? rest;
        const far = (latest.current.depth * wide.value * (at + 1)) / count;
        echo.style.transform = `translate(${(x * far).toFixed(4)}em, ${(y * far).toFixed(4)}em)`;
      }
    }
    place();
    if (still) {
      wake.current = place;
      return undefined;
    }

    const loop = createPaintLoop(element, (seconds) => {
      const circles = latest.current.idle && !pointer;
      if (circles) time += seconds;
      const box = element.getBoundingClientRect();
      const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      const goal = pointer ? awayFrom(pointer, middle, box.width / 2) : circling(time);
      wide = swingBack(wide, seconds);
      let moving = wide.value !== 1 || wide.speed !== 0;
      for (const [at, spot] of spots.entries()) {
        const follow = 1 - Math.exp(-seconds * paceOf(at, count));
        spot.x += (goal.x - spot.x) * follow;
        spot.y += (goal.y - spot.y) * follow;
        if (Math.hypot(goal.x - spot.x, goal.y - spot.y) > 0.002) moving = true;
      }
      place();
      return moving || circles;
    });
    wake.current = loop.wake;

    const events = new AbortController();
    const { signal } = events;
    const leave = () => {
      pointer = null;
      loop.wake();
    };
    window.addEventListener(
      'pointermove',
      (event) => {
        pointer = { x: event.clientX, y: event.clientY };
        loop.wake();
      },
      { signal, passive: true },
    );
    element.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0) return;
        wide = { ...wide, speed: wide.speed + KICK };
        loop.wake();
      },
      { signal },
    );
    document.documentElement.addEventListener('pointerleave', leave, { signal });
    window.addEventListener('pointercancel', leave, { signal });
    window.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && leave(), {
      signal,
    });
    return () => {
      events.abort();
      loop.destroy();
      wake.current = undefined;
    };
  }, [root, count, still]);
}
