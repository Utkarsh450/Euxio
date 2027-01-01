import { useLayoutEffect, useRef } from 'react';
import { boxIn, type Box } from '@/registry/core/box';
import { wordsIn } from './voice-field.hill';
import { voiceFieldStyles as styles } from './voice-field.styles';

/** More at once were not just spoken, for example a text that is there from the start. */
const MOST_AT_ONCE = 6;

interface VoiceWordsProps {
  text: string;
  /** Called for each new word with its place in the field. */
  onWord: (place: Box) => void;
}

/** The words. A new one keeps its place empty until its sparks arrive, which the styles do alone. */
export function VoiceWords({ text, onWord }: VoiceWordsProps) {
  const words = wordsIn(text);
  const count = words.length;
  const line = useRef<HTMLParagraphElement>(null);
  const known = useRef(0);

  useLayoutEffect(() => {
    const field = line.current?.closest('section');
    const fresh = [...(line.current?.children ?? [])].slice(known.current, count);
    known.current = count;
    if (!field || fresh.length > MOST_AT_ONCE) return;
    for (const word of fresh) onWord(boxIn(field, word.getBoundingClientRect()));
  }, [count, line, known, onWord]);

  return (
    <p ref={line}>
      {words.map((word, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- the same word can come twice
        <span key={index} className={styles.word}>
          {word}{' '}
        </span>
      ))}
    </p>
  );
}
