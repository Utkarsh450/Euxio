import { useReducedMotion } from 'motion/react';
import { useEffect, useImperativeHandle, useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { createPit, type PitSettings } from './letter-pit.engine';
import { letterPitStyles as styles } from './letter-pit.styles';
import type { LetterPitProps, TileColor } from './letter-pit.types';

const palette: readonly TileColor[] = [
  { fill: '#ff5a36', text: '#1d0a05' },
  { fill: '#ffc53d', text: '#2b1d00' },
  { fill: '#3ddc84', text: '#04200f' },
  { fill: '#4da3ff', text: '#03162b' },
  { fill: '#c08bff', text: '#1a0733' },
  { fill: '#ff8fd0', text: '#300a20' },
];

/** Letters in a pit. Grab one and throw it, or tap between them. */
export function LetterPit({
  text,
  colors = palette,
  gravity = 1,
  bounce = 0.45,
  actionsRef,
  className,
  ...props
}: LetterPitProps) {
  const host = useRef<HTMLDivElement>(null);
  const pit = useRef<ReturnType<typeof createPit>>(null);
  const latest = useRef<PitSettings>({ gravity, bounce });
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = { gravity, bounce };
    pit.current?.change(latest.current);
  }, [gravity, bounce]);

  useEffect(() => {
    if (!host.current || !text) return undefined;
    pit.current = createPit(host.current, latest.current, still);
    return () => {
      pit.current?.destroy();
      pit.current = null;
    };
  }, [still, text]);

  useImperativeHandle(actionsRef, () => ({ shake: () => pit.current?.shake() }), []);

  return (
    <div {...props} ref={host} className={cn(styles.root, className)}>
      <span className="sr-only">{text}</span>
      {Array.from(text.replaceAll(/\s/g, '')).map((letter, at) => {
        const color = colors[at % colors.length];
        return (
          <span
            // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
            key={`${text}-${at}`}
            data-tile
            aria-hidden
            style={{ backgroundColor: color?.fill, color: color?.text }}
            className={styles.tile}
          >
            {letter}
          </span>
        );
      })}
    </div>
  );
}
