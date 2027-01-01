import { useMotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { hexOf } from '@/registry/core/color';
import { scaleOf } from '@/registry/core/pointer';
import { colorOf, movedBy, pixelAt, stepOf, type Pixels, type Point } from './color-loupe.logic';
import { paintLoupe, readPixels } from './color-loupe.pixels';

interface Picture {
  src: string;
  ratio: number | undefined;
  pixels: Pixels | null;
}

/** The pixels of a picture: undefined while it loads, null when it cannot be read. */
function usePixels(src: string, ratio?: number): Pixels | null | undefined {
  const [picture, setPicture] = useState<Picture>();
  useEffect(() => {
    let current = true;
    const done = (pixels: Pixels | null) => {
      if (current) setPicture({ src, ratio, pixels });
    };
    readPixels(src, ratio).then(done, () => done(null));
    return () => {
      current = false;
    };
  }, [src, ratio]);
  return picture?.src === src && picture.ratio === ratio ? picture.pixels : undefined;
}

/** Moves the loupe without rendering. Only a new color renders. */
export function useLoupe(src: string, across: number, ratio?: number) {
  const pixels = usePixels(src, ratio);
  const surface = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<Point>({ x: 0.5, y: 0.5 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [color, setColor] = useState<string | null>(null);

  function look(to: Point) {
    const root = surface.current;
    if (!root || !pixels) return;
    place.current = to;
    x.set(to.x * root.offsetWidth);
    y.set(to.y * root.offsetHeight);
    const pixel = pixelAt(pixels, to);
    paintLoupe(canvas.current, pixels, pixel, across);
    const found = colorOf(pixels, pixel);
    if (found) setColor(hexOf(found));
  }

  return {
    pixels,
    surface,
    /** It has just appeared, so it still needs its first picture. */
    showOn: (element: HTMLCanvasElement | null) => {
      canvas.current = element;
      if (element && pixels) paintLoupe(element, pixels, pixelAt(pixels, place.current), across);
    },
    x,
    y,
    color,
    /** Where the loupe was last, for the keyboard. */
    lookAgain: () => look(place.current),
    lookAt: (clientX: number, clientY: number) => {
      const root = surface.current;
      if (!root) return;
      const { left, top } = root.getBoundingClientRect();
      const scale = scaleOf(root);
      const part = (distance: number, size: number) =>
        Math.min(1, Math.max(0, distance / scale / (size || 1)));
      look({
        x: part(clientX - left, root.offsetWidth),
        y: part(clientY - top, root.offsetHeight),
      });
    },
    /** True when the key was an arrow. */
    step: (key: string, far: boolean): boolean => {
      const by = stepOf(key, far);
      if (!by || !pixels) return false;
      look(movedBy(pixels, place.current, by));
      return true;
    },
  };
}
