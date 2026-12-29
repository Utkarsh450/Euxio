import type { CSSProperties } from 'react';
import { cn } from '@/registry/core/utils';
import { useNeon } from './neon-text.hook';
import { lightOf, neonTextStyles as styles } from './neon-text.styles';
import type { NeonTextProps } from './neon-text.types';

const palette = ['#ff2e88', '#22d3ff'] as const;
const lit: CSSProperties & Record<'--light', number> = { '--light': 1 };

/** Text as a neon sign. It looks best on something dark. Click a letter to switch it. */
export function NeonText({
  text,
  colors = palette,
  glow = 1,
  flicker = true,
  className,
  onPointerDown,
  ...props
}: NeonTextProps) {
  const { root, toggle } = useNeon(flicker);
  return (
    <span
      {...props}
      ref={root}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        toggle(event);
      }}
      className={cn(styles.root, className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((word, at) => (
          // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
          <span key={`${text}-${at}`}>
            {at > 0 && ' '}
            <span className={styles.word}>
              {Array.from(word).map((letter, place) => (
                <span
                  // oxlint-disable-next-line react/no-array-index-key -- a place in the word
                  key={place}
                  data-neon="on"
                  style={{ ...lit, ...lightOf(colors[at % colors.length] ?? palette[0], glow) }}
                  className={styles.letter}
                >
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
