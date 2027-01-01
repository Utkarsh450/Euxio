import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { playSound } from '@/registry/core/sound';
import { strike, stutter, type Blink } from './neon-text.flicker';

/** The quietest time between two bad contacts, in milliseconds. */
const CALM = 1800;

type Timers = Map<HTMLElement, ReturnType<typeof setTimeout>>;

/** Plays one blink after the other. A new start replaces the old one. */
function shine(timers: Timers, letter: HTMLElement, blinks: readonly Blink[]) {
  clearTimeout(timers.get(letter));
  const [now, ...later] = blinks;
  if (!now) return;
  letter.style.setProperty('--light', String(now[0]));
  if (later.length === 0) return;
  timers.set(
    letter,
    setTimeout(() => shine(timers, letter, later), now[1]),
  );
}

/** Writes the light straight to each letter, so React does not render on every blink. */
export function useNeon(flicker: boolean) {
  const root = useRef<HTMLSpanElement>(null);
  const timers = useRef<Timers>(new Map());
  const still = useReducedMotion() ?? false;

  /** Switches one letter. */
  const toggle = useCallback(
    (event: PointerEvent) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const letter = event.target.closest<HTMLElement>('[data-neon]');
      if (!letter) return;
      const on = letter.dataset['neon'] !== 'on';
      letter.dataset['neon'] = on ? 'on' : 'off';
      playSound(on ? 'on' : 'off');
      shine(timers.current, letter, on ? (still ? [[1, 0]] : strike(Math.random)) : [[0, 0]]);
    },
    [still],
  );

  useEffect(() => {
    const element = root.current;
    if (!element || still || typeof IntersectionObserver === 'undefined') return undefined;
    const running = timers.current;
    const lettersOf = () => [...element.querySelectorAll<HTMLElement>('[data-neon]')];
    let started = false;
    let next: ReturnType<typeof setTimeout> | undefined;

    function badContact() {
      next = setTimeout(
        () => {
          const lit = lettersOf().filter((letter) => letter.dataset['neon'] === 'on');
          const letter = lit[Math.floor(Math.random() * lit.length)];
          if (letter) shine(running, letter, stutter(Math.random));
          badContact();
        },
        CALM + Math.random() * 3200,
      );
    }
    // Nothing blinks while nobody can see it.
    const sight = new IntersectionObserver(([entry]) => {
      clearTimeout(next);
      if (!entry?.isIntersecting) return;
      if (!started) for (const letter of lettersOf()) shine(running, letter, strike(Math.random));
      started = true;
      if (flicker) badContact();
    });
    sight.observe(element);
    return () => {
      sight.disconnect();
      clearTimeout(next);
      for (const timer of running.values()) clearTimeout(timer);
      running.clear();
      for (const letter of lettersOf()) {
        letter.style.setProperty('--light', letter.dataset['neon'] === 'on' ? '1' : '0');
      }
    };
  }, [flicker, still]);

  return { root, toggle };
}
