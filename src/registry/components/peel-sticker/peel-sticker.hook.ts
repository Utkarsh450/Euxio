import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { foldAt, letsGo, type Size } from './peel-sticker.fold';

/** How far the corner stands up while it waits, and when the pointer is over it. */
const WAITS = 16;
const INVITES = 34;
const settle = { type: 'spring', bounce: 0.28, visualDuration: 0.4 } as const;

export function usePeel(onPeel: (() => void) | undefined) {
  const still = useReducedMotion() ?? false;
  const root = useRef<HTMLDivElement>(null);
  const below = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const [state, setState] = useState<'on' | 'leaves' | 'off'>('on');
  /** How far the corner is from its place, to the left and up. */
  const x = useMotionValue(WAITS);
  const y = useMotionValue(WAITS * 0.8);
  const fade = useMotionValue(1);
  const drag = useRef<{ x: number; y: number; scale: number } | null>(null);
  /** The hand has pulled, so the click at the end of it is not a press. */
  const pulled = useRef(false);
  const running = useRef<{ stop: () => void }[]>([]);
  const stop = () => running.current.forEach((one) => one.stop());
  useEffect(() => () => running.current.forEach((one) => one.stop()), []);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);

  const corner = () => ({ x: size.width - x.get(), y: size.height - y.get() });
  const fold = useTransform(() => foldAt(corner(), size));

  const go = (toX: number, toY: number) => {
    stop();
    running.current = [animate(x, toX, settle), animate(y, toY, settle)];
  };
  const rest = (over: boolean) => {
    const lift = over && !still ? INVITES : WAITS;
    go(lift, lift * 0.8);
  };

  function peel() {
    if (state !== 'on') return;
    setState('leaves');
    stop();
    const done = () => {
      setState('off');
      onPeel?.();
    };
    if (still) {
      running.current = [animate(fade, 0, { duration: 0.2, onComplete: done })];
      return;
    }
    // On in the direction of the pull, until the whole sheet is turned over.
    const pull = { x: Math.max(x.get(), 1), y: Math.max(y.get(), 1) };
    const far = Math.hypot(pull.x, pull.y);
    const { width, height } = size;
    const need = ((width * pull.x + height * pull.y) / far) * 2.15;
    const left = Math.max(0.3, 1 - far / need);
    const move = { duration: 0.75 * left, ease: [0.4, 0, 0.7, 1] } as const;
    running.current = [
      animate(x, (pull.x / far) * need, move),
      animate(y, (pull.y / far) * need, move),
      animate(fade, 0, {
        delay: move.duration * 0.62,
        duration: move.duration * 0.4,
        onComplete: done,
      }),
    ];
  }

  // The button is gone, so what it uncovered takes the focus.
  const hadFocus = useRef(false);
  useEffect(() => {
    if (state === 'off' && hadFocus.current) below.current?.focus({ preventScroll: true });
  }, [state]);

  return {
    root,
    below,
    state,
    fade,
    ready: size.width > 0,
    front: useTransform(fold, ({ front }) => front),
    back: useTransform(fold, ({ back }) => back),
    turn: useTransform(fold, ({ turn }) => turn),
    /** Light on the bend of the paper, and the shade it throws on what still sticks. */
    bend: useTransform(
      fold,
      ({ angle, start }) =>
        `linear-gradient(${angle}deg, rgb(0 0 0 / 0.3) ${start}px, rgb(255 255 255 / 0.55) ${start + 9}px, rgb(255 255 255 / 0.1) ${start + 22}px, rgb(0 0 0 / 0.1) ${start + 90}px)`,
    ),
    shade: useTransform(
      fold,
      ({ angle, start }) =>
        `linear-gradient(${angle}deg, transparent ${start - 34}px, rgb(0 0 0 / 0.26) ${start}px)`,
    ),
    grip: {
      onPointerEnter: () => !drag.current && state === 'on' && rest(true),
      onPointerLeave: () => !drag.current && state === 'on' && rest(false),
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || state !== 'on' || !root.current) return;
        stop();
        pulled.current = false;
        capturePointer(event.currentTarget, event.pointerId);
        const scale = scaleOf(root.current);
        drag.current = {
          x: event.clientX / scale + x.get(),
          y: event.clientY / scale + y.get(),
          scale,
        };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const now = drag.current;
        if (!now || state !== 'on') return;
        const [toX, toY] = [now.x - event.clientX / now.scale, now.y - event.clientY / now.scale];
        if (Math.hypot(toX - x.get(), toY - y.get()) > 4) pulled.current = true;
        // Paper cannot be pulled out of its own corner.
        x.set(Math.max(2, toX));
        y.set(Math.max(2, toY));
        if (letsGo(corner(), size)) {
          drag.current = null;
          peel();
        }
      },
      onPointerUp: () => {
        if (!drag.current || state !== 'on') return;
        drag.current = null;
        if (pulled.current) rest(true);
      },
      onPointerCancel: () => {
        drag.current = null;
        if (state === 'on') rest(false);
      },
    },
    /** A press without a pull, or a key, takes it off as well. */
    press: (event: { currentTarget: HTMLElement }) => {
      hadFocus.current = event.currentTarget.matches(':focus');
      if (!pulled.current) peel();
      pulled.current = false;
    },
  };
}
