import { useEffect, useRef, useState } from 'react';
import { DUST_SECONDS, grainAt, grainsFrom } from './vanishing-input.dust';

/** Goes through the examples while nobody types. */
export function usePlaceholder(placeholders: readonly string[], every: number, running: boolean) {
  const [index, setIndex] = useState(0);
  const count = placeholders.length;
  useEffect(() => {
    if (!running || count < 2) return undefined;
    const timer = setInterval(() => setIndex((now) => (now + 1) % count), every * 1000);
    return () => clearInterval(timer);
  }, [running, count, every]);
  return placeholders[index % Math.max(1, count)] ?? '';
}

/** Draws the text of a field on a canvas above it and lets it blow away. */
export function useDust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function blow(input: HTMLInputElement) {
    const context = canvas.current?.getContext('2d', { willReadFrequently: true });
    if (!canvas.current || !context) return;
    cancelAnimationFrame(frame.current);
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(input.clientWidth * scale);
    const height = Math.round(input.clientHeight * scale);
    if (width === 0 || height === 0) return;
    canvas.current.width = width;
    canvas.current.height = height;

    const style = getComputedStyle(input);
    context.font = `${style.fontWeight} ${Number.parseFloat(style.fontSize) * scale}px ${style.fontFamily}`;
    context.fillStyle = style.color;
    context.textBaseline = 'middle';
    // Long text is scrolled inside the field, so draw only the part people saw.
    const left = (Number.parseFloat(style.paddingLeft) - input.scrollLeft) * scale;
    context.fillText(input.value, left, height / 2);

    const step = Math.max(1, Math.round(scale));
    const grains = grainsFrom(
      context.getImageData(0, 0, width, height).data,
      width,
      step,
      Math.random,
    );
    const start = performance.now();
    const draw = () => {
      const seconds = (performance.now() - start) / 1000;
      context.clearRect(0, 0, width, height);
      if (seconds >= DUST_SECONDS) return;
      for (const grain of grains) {
        const { x, y, opacity } = grainAt(grain, seconds);
        if (opacity > 0) {
          context.globalAlpha = opacity;
          context.fillRect(x, y, step, step);
        }
      }
      frame.current = requestAnimationFrame(draw);
    };
    draw();
  }

  return { canvas, blow };
}
