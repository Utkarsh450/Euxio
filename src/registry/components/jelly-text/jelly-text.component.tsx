import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { useJelly } from './jelly-text.hook';
import { jellyTextStyles as styles } from './jelly-text.styles';
import type { JellyTextProps } from './jelly-text.types';

/** Lighter on top and darker below, like something soft that lets light through. */
const jellyOf = (color: string) =>
  `linear-gradient(180deg, color-mix(in oklab, ${color} 62%, white) 14%, ${color} 52%, color-mix(in oklab, ${color} 82%, black) 88%)`;

/** Text made of jelly. Poke a letter, or pull it and let go. */
export function JellyText({ text, colors, softness = 1, className, ...props }: JellyTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  useJelly(root, text, softness);
  const words = text.split(' ');
  // Counts through all words, so the colors go on after a space.
  const starts = words.map((_, at) => words.slice(0, at).join('').length);
  return (
    <span {...props} ref={root} className={cn(styles.root, className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, at) => (
          // oxlint-disable-next-line react/no-array-index-key -- a place in the text, not an item
          <span key={`${text}-${at}`}>
            {at > 0 && ' '}
            <span className={styles.word}>
              {Array.from(word).map((letter, place) => {
                const color = colors?.[((starts[at] ?? 0) + place) % colors.length];
                return (
                  // oxlint-disable-next-line react/no-array-index-key -- a place in the word
                  <span key={place} className={styles.cell}>
                    <span
                      data-jelly
                      style={color ? { backgroundImage: jellyOf(color) } : undefined}
                      className={cn(styles.letter, color && styles.colored)}
                    >
                      {letter}
                    </span>
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
