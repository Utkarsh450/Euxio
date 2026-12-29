import type { Ref } from 'react';
import { BAR_COUNT } from './voice-note.audio';
import { voiceNoteStyles as styles } from './voice-note.styles';

const positions = Array.from({ length: BAR_COUNT }, (_, position) => position);

interface VoiceNoteWaveProps {
  levels: readonly number[];
  /** The bright copy on top. Its right side is cut off at the played part. */
  playedRef: Ref<HTMLSpanElement>;
}

/** A finished recording. The played part is bright. */
export function VoiceNoteWave({ levels, playedRef }: VoiceNoteWaveProps) {
  const bars = positions.map((position) => (
    <span
      key={position}
      className={styles.bar}
      style={{ height: `${4 + (levels[position] ?? 0) * 28}px` }}
    />
  ));
  return (
    <span aria-hidden className={styles.wave}>
      <span className={styles.unplayed}>{bars}</span>
      <span ref={playedRef} style={{ clipPath: 'inset(0 100% 0 0)' }} className={styles.played}>
        {bars}
      </span>
    </span>
  );
}
