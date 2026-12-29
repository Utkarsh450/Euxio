import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useRef, type RefObject } from 'react';
import { BAR_COUNT } from './voice-note.audio';
import { voiceNoteStyles as styles } from './voice-note.styles';
import { barLevel, waveShift, type LiveLevels } from './voice-note.wave';

/** Distance between two bars, as a share of the whole wave. */
const PITCH = 100 / BAR_COUNT;
// One more than fits, so a bar can leave on the left while the next one arrives.
const bars = Array.from({ length: BAR_COUNT + 1 }, (_, index) => ({
  id: `bar-${index}`,
  left: `${index * PITCH}%`,
}));

/** Slides along while you speak. It draws straight to the page, so it never waits for React. */
export function VoiceNoteLiveWave({ source }: { source: RefObject<LiveLevels> }) {
  const strip = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useAnimationFrame(() => {
    if (!strip.current) return;
    const now = performance.now();
    const shift = reducedMotion ? 1 : waveShift(now, source.current.measuredAt);
    strip.current.style.transform = `translateX(${-shift * PITCH}%)`;
    Array.from(strip.current.children).forEach((bar, index) => {
      if (bar instanceof HTMLElement) {
        bar.style.height = barHeight(barLevel(source.current, BAR_COUNT - index, now));
      }
    });
  });

  return (
    <span aria-hidden className={styles.liveWave}>
      <span ref={strip} className={styles.strip}>
        {bars.map(({ id, left }) => (
          <span key={id} style={{ left, height: barHeight(0) }} className={styles.liveBar} />
        ))}
      </span>
    </span>
  );
}

/** Silence is a dot. */
const barHeight = (level: number) => `${4 + level * 28}px`;
