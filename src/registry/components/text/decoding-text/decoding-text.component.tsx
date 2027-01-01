import { useInView } from 'motion/react';
import { Fragment, useEffect, useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { decode, pickFrom } from './decoding-text.decode';
import { useDecoding } from './decoding-text.hook';
import { decodingTextStyles as styles } from './decoding-text.styles';
import type { DecodingTextProps } from './decoding-text.types';

/** Random letters that settle into the text. Screen readers only get the finished text. */
export function DecodingText({
  text,
  duration = 1.1,
  letters = 'abcdefghikmnoprstuvxyz0123456789#%&*+=?/',
  playOn = 'view',
  className,
  onPointerEnter,
  ...props
}: DecodingTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const seen = useInView(root, { once: true });
  const { progress, play } = useDecoding(duration);
  const plays = playOn === 'view' && seen;

  useEffect(() => {
    if (plays && text) play();
  }, [plays, play, text]);

  return (
    <span
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (playOn === 'hover') play();
      }}
      className={cn(styles.root, className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {decode(text, progress, pickFrom(letters)).map((word, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
          <Fragment key={index}>
            {index > 0 && ' '}
            <span className={styles.word}>
              {word.map(({ real, wrong }, place) => (
                // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
                <span key={place} className={styles.letter}>
                  <span className={wrong === null ? undefined : styles.hidden}>{real}</span>
                  {wrong !== null && <span className={styles.wrong}>{wrong}</span>}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
