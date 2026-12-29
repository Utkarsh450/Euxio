import { Pause, Play, X } from 'lucide-react';
import { motion, useAnimationFrame } from 'motion/react';
import { useRef, useState } from 'react';
import { VoiceNoteWave } from './voice-note-wave.component';
import { formatTime } from './voice-note.audio';
import { fadeIn } from './voice-note.motion';
import { voiceNoteStyles as styles } from './voice-note.styles';
import type { FinishedNote } from './voice-note.types';

interface VoiceNotePlayerProps {
  note: FinishedNote;
  onDiscard: () => void;
}

export function VoiceNotePlayer({ note, onDiscard }: VoiceNotePlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const playedRef = useRef<HTMLSpanElement>(null);
  /** Whole seconds. The wave itself moves on every frame, without re-rendering. */
  const [second, setSecond] = useState(0);
  const Icon = playing ? Pause : Play;
  const started = playing || second > 0;

  function show(position: number) {
    const left = 100 - Math.min(1, position / note.duration) * 100;
    if (playedRef.current) playedRef.current.style.clipPath = `inset(0 ${left}% 0 0)`;
    setSecond(Math.floor(position));
  }
  useAnimationFrame(() => {
    if (playing && audioRef.current) show(audioRef.current.currentTime);
  });

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.pause();
    else audio.play().catch(() => setPlaying(false));
  }

  return (
    <motion.div {...fadeIn} className={styles.player}>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- the person just recorded this themselves */}
      <audio
        ref={audioRef}
        src={note.url}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          show(0);
        }}
      />
      <button
        type="button"
        data-voice-note-focus=""
        aria-label={playing ? 'Pause recording' : 'Play recording'}
        onClick={toggle}
        className={styles.playButton}
      >
        <Icon aria-hidden className={styles.playIcon} />
      </button>
      <VoiceNoteWave levels={note.levels} playedRef={playedRef} />
      <span className={styles.playerTime}>{formatTime(started ? second : note.duration)}</span>
      <button
        type="button"
        aria-label="Delete recording"
        onClick={onDiscard}
        className={styles.playerButton}
      >
        <X aria-hidden className={styles.icon} />
      </button>
    </motion.div>
  );
}
