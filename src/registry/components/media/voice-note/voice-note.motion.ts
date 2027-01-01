import { duration, ease, spring } from '@/registry/core/motion';
import type { VoiceNoteState } from './voice-note.types';

/** Pixels. The pill grows as it has more to show. */
export const pillWidth: Record<VoiceNoteState['status'], number> = {
  idle: 216,
  // It opens on the press itself, not when the microphone is ready.
  requesting: 300,
  recording: 300,
  recorded: 300,
  error: 216,
};

/** A small overshoot as the pill opens. */
export const pillSpring = { ...spring, bounce: 0.2, visualDuration: 0.3 } as const;

/** The pill leans after the finger, but holds back the further it goes. */
export const pillPull = (slide: number) => -18 * (1 - Math.exp(-slide / 70));
export const instant = { duration: 0 } as const;

/** New content waits for the pill to start opening, then fades in. */
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: duration.reveal, delay: 0.06, ease: ease.arrive },
} as const;
