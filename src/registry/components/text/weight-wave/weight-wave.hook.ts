import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type RefObject } from 'react';
import { createPaintLoop } from '@/registry/core/canvas';
import {
  approach,
  idleStrength,
  PULSE_LIFE,
  pulseStrength,
  spread,
  strengthAt,
  type LetterSize,
} from './weight-wave.math';
import type { WeightWaveProps } from './weight-wave.types';

/** The slow wave looks the same with half of the pictures, and new weights are a lot of work for a browser. */
const CALM = 1 / 32;

type WaveOptions = Required<Pick<WeightWaveProps, 'weights' | 'reach' | 'lift' | 'idle'>>;

/** Writes the weight straight to each letter, so React does not render on every frame. */
export function useWeightWave(
  root: RefObject<HTMLElement | null>,
  text: string,
  options: WaveOptions,
) {
  const latest = useRef(options);
  const change = useRef<() => void>(undefined);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = options;
    change.current?.();
  }, [options]);

  useEffect(() => {
    const element = root.current;
    if (!element || still || !text) return undefined;
    const letters = [...element.querySelectorAll<HTMLElement>('[data-letter]')];
    const strengths = letters.map(() => 0);
    let places: { x: number; y: number }[] = [];
    let words: { from: number; room: number; sizes: LetterSize[] }[] = [];
    let width = 1;
    let pointer: { x: number; y: number } | null = null;
    let pulses: { x: number; y: number; age: number }[] = [];
    let time = 0;
    /** Seconds that were not drawn yet. */
    let waited = 0;

    /** The room of each letter never changes, so this is only needed when the size does. */
    function measure() {
      if (!element) return;
      const { weights } = latest.current;
      const widthsAt = (weight: number) => {
        for (const letter of letters) letter.style.fontWeight = String(weight);
        return letters.map((letter) => letter.offsetWidth && letter.getBoundingClientRect().width);
      };
      const box = element.getBoundingClientRect();
      const scale = box.width / element.offsetWidth || 1;
      const light = widthsAt(weights[0]);
      const bold = widthsAt(weights[1]);
      width = Math.max(1, box.width);
      const rooms = letters.map((letter) => letter.parentElement?.getBoundingClientRect() ?? box);
      places = rooms.map((room) => ({
        x: room.left + room.width / 2 - box.left,
        y: room.top + room.height / 2 - box.top,
      }));
      let from = 0;
      words = [...element.querySelectorAll('[data-word]')].map((word) => {
        const own = word.getBoundingClientRect();
        const count = word.childElementCount;
        const sizes = rooms.slice(from, from + count).map((room, at) => ({
          left: (room.left - own.left) / scale,
          light: (light[from + at] ?? 0) / scale,
          bold: (bold[from + at] ?? 0) / scale,
        }));
        from += count;
        return { from: from - count, room: own.width / scale, sizes };
      });
    }

    const loop = createPaintLoop(element, (passed) => {
      const { weights, reach, lift, idle } = latest.current;
      waited += passed;
      if (idle && !pointer && pulses.length === 0 && waited < CALM) return true;
      const seconds = waited;
      waited = 0;
      time += seconds;
      pulses = pulses
        .map((pulse) => ({ ...pulse, age: pulse.age + seconds }))
        .filter(({ age }) => age < PULSE_LIFE);
      let moving = pulses.length > 0;
      for (const [index, letter] of letters.entries()) {
        const place = places[index] ?? { x: 0, y: 0 };
        let goal = 0;
        if (pointer) {
          goal = strengthAt(Math.hypot(place.x - pointer.x, place.y - pointer.y), reach);
        } else if (idle) goal = idleStrength(place.x / width, time);
        for (const { x, y, age } of pulses) {
          goal = Math.max(goal, pulseStrength(Math.hypot(place.x - x, place.y - y), age, reach));
        }
        const strength = approach(strengths[index] ?? 0, goal, seconds);
        strengths[index] = strength;
        if (Math.abs(goal - strength) > 0.001) moving = true;
        // Rounded only a little, so a slow change has no visible steps.
        letter.style.fontWeight = (weights[0] + (weights[1] - weights[0]) * strength).toFixed(1);
      }
      for (const { from, room, sizes } of words) {
        const own = strengths.slice(from, from + sizes.length);
        for (const [at, shift] of spread(sizes, own, room).entries()) {
          const letter = letters[from + at];
          const rise = (-lift * (own[at] ?? 0)).toFixed(4);
          if (letter) letter.style.transform = `translate(${shift.toFixed(2)}px, ${rise}em)`;
        }
      }
      return moving || pointer !== null || idle;
    });
    const update = () => {
      measure();
      loop.wake();
    };
    change.current = update;

    const events = new AbortController();
    const { signal } = events;
    window.addEventListener(
      'pointermove',
      (event) => {
        const box = element.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        const { reach } = latest.current;
        const near = x > -reach && y > -reach && x < box.width + reach && y < box.height + reach;
        if (!near && !pointer) return;
        pointer = near ? { x, y } : null;
        if (!near) time = 0;
        loop.wake();
      },
      { signal, passive: true },
    );
    window.addEventListener(
      'pointerdown',
      (event) => {
        const box = element.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        if (event.button !== 0 || x < 0 || y < 0 || x > box.width || y > box.height) return;
        pulses = [...pulses.slice(-3), { x, y, age: 0 }];
        loop.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      pointer = null;
      time = 0;
      loop.wake();
    };
    document.documentElement.addEventListener('pointerleave', leave, { signal });
    window.addEventListener('pointercancel', leave, { signal });
    window.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && leave(), {
      signal,
    });
    const sizes = new ResizeObserver(update);
    sizes.observe(element);
    // A web font that arrives late has other widths.
    void document.fonts?.ready.then(() => {
      if (!signal.aborted) update();
    });

    return () => {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      change.current = undefined;
      for (const letter of letters) letter.removeAttribute('style');
    };
  }, [root, still, text]);
}
