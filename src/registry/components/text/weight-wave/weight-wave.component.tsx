import { Fragment, useMemo, useRef, type CSSProperties } from 'react';
import { cn } from '@/registry/core/utils';
import { useWeightWave } from './weight-wave.hook';
import { restingWeight } from './weight-wave.math';
import { weightWaveStyles as styles } from './weight-wave.styles';
import type { WeightWaveProps } from './weight-wave.types';

/** Letters that gain weight around the pointer. The line itself never changes its width. */
export function WeightWave({
  text,
  weights: [light, bold] = [300, 800],
  reach = 140,
  lift = 0.06,
  idle = true,
  className,
  style,
  ...props
}: WeightWaveProps) {
  const root = useRef<HTMLSpanElement>(null);
  const options = useMemo(
    () => ({ weights: [light, bold] as const, reach, lift, idle }),
    [light, bold, reach, lift, idle],
  );
  useWeightWave(root, text, options);

  return (
    <span
      {...props}
      ref={root}
      style={{ ...style, '--weight-rest': restingWeight([light, bold]) } as CSSProperties}
      className={cn(styles.root, className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((word, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
          <Fragment key={index}>
            {index > 0 && ' '}
            <span data-word className={styles.word}>
              {Array.from(word).map((letter, place) => (
                // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
                <span key={place} className={styles.place}>
                  <span className={styles.room}>{letter}</span>
                  <span data-letter className={styles.letter}>
                    {letter}
                  </span>
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
