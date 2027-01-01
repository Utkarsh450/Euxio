import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { createSand, type SandSettings } from './sand-text.engine';
import { sandTextStyles as styles } from './sand-text.styles';
import type { SandTextProps } from './sand-text.types';

/** Words made of sand. The real text stays in the page, and shows when nothing may move. */
export function SandText({
  text,
  colors,
  reach = 70,
  grains = 6000,
  className,
  ...props
}: SandTextProps) {
  const words = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sand = useRef<ReturnType<typeof createSand>>(null);
  const latest = useRef<SandSettings>({ text, colors, reach, most: grains });
  const [drawn, setDrawn] = useState(false);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = { text, colors, reach, most: grains };
    sand.current?.change(latest.current);
  }, [text, colors, reach, grains]);

  useEffect(() => {
    if (still || !canvas.current || !words.current) return undefined;
    sand.current = createSand(canvas.current, words.current, latest.current);
    setDrawn(sand.current !== null);
    return () => {
      sand.current?.destroy();
      sand.current = null;
      setDrawn(false);
    };
  }, [still]);

  return (
    <span {...props} className={cn(styles.root, className)}>
      <span ref={words} className={drawn ? styles.hidden : undefined}>
        {text}
      </span>
      {!still && <canvas ref={canvas} aria-hidden className={styles.canvas} />}
    </span>
  );
}
