import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { capturePointer } from '@/registry/core/pointer';
import { colorAt, parseHex, pointOf, toHex, toHsv, type Hsv } from './color-wheel.math';

/** Remembers hue and saturation, because the hex of black or gray has forgotten them. */
export function useColor(value: string, onValueChange: (value: string) => void) {
  const [last, setLast] = useState(() => toHsv(value));
  const hex = parseHex(value) ?? '#000000';
  const color = toHex(last) === hex ? last : toHsv(hex);

  function change(next: Partial<Hsv>) {
    const whole = { ...color, ...next };
    setLast(whole);
    if (toHex(whole) !== hex) onValueChange(toHex(whole));
  }

  return { color, hex, change };
}

/** Under a finger the handle is exactly there. Any other change makes it glide. */
export function useWheel(color: Hsv, change: (next: Partial<Hsv>) => void) {
  const point = pointOf(color);
  const x = useMotionValue(point.x);
  const y = useMotionValue(point.y);
  const dragging = useRef(false);
  const transition = useReducedMotion() ? instant : spring;

  useEffect(() => {
    if (dragging.current) return;
    animate(x, point.x, transition);
    animate(y, point.y, transition);
  }, [x, y, point.x, point.y, transition]);

  function moveTo(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const next = colorAt(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      ((event.clientY - box.top) / box.height) * 2 - 1,
    );
    const place = pointOf({ ...next, v: 1 });
    x.jump(place.x);
    y.jump(place.y);
    change(next);
  }
  const letGo = () => {
    dragging.current = false;
  };

  return {
    left: useTransform(x, (now) => `${50 + now * 50}%`),
    top: useTransform(y, (now) => `${50 + now * 50}%`),
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0) return;
        capturePointer(event.currentTarget, event.pointerId);
        dragging.current = true;
        moveTo(event);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (dragging.current) moveTo(event);
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
      onLostPointerCapture: letGo,
    },
  };
}
