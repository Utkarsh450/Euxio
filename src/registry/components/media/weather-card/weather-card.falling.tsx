import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { createPainter } from './weather-card.painter';
import { weatherCardStyles as styles } from './weather-card.styles';
import type { Sky } from './weather-card.types';

/** Rain and snow. It rests while it is off screen, and when nothing falls. */
export function Falling({ sky }: { sky: Sky }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const change = useRef<((sky: Sky) => void) | null>(null);
  const latest = useRef(sky);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext('2d');
    if (!element || !pen) return undefined;
    const painter = createPainter(pen, latest.current);
    let frame = 0;
    let last = 0;
    let visible = false;

    function tick(now: number) {
      painter.paint((now - last) / 1000);
      last = now;
      frame = painter.isBusy() ? requestAnimationFrame(tick) : 0;
    }
    function start() {
      if (still) {
        painter.settle();
        painter.paint(0);
      } else if (visible && frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    const sizes = new ResizeObserver(() => {
      const density = Math.min(2, window.devicePixelRatio);
      element.width = Math.round(element.offsetWidth * density);
      element.height = Math.round(element.offsetHeight * density);
      painter.paint(0);
      start();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) start();
      else stop();
    });
    sizes.observe(element);
    sight.observe(element);
    change.current = (next) => {
      painter.setSky(next);
      start();
    };
    return () => {
      stop();
      sizes.disconnect();
      sight.disconnect();
      change.current = null;
    };
  }, [still]);

  useEffect(() => {
    latest.current = sky;
    change.current?.(sky);
  }, [sky]);

  return <canvas ref={canvas} aria-hidden className={styles.canvas} />;
}
