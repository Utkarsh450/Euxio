export interface Tone {
  /** Hertz at the start, and at the end when it slides. */
  from: number;
  to?: number;
  /** Seconds after the sound begins. */
  at?: number;
  /** Seconds it lasts. */
  lasts: number;
  /** From 0 to 1. */
  volume?: number;
}

/** Every sound is a few short tones, so there are no audio files to download or to license. */
export const sounds = {
  /** A menu, a calendar or a message appears. */
  open: [{ from: 420, to: 640, lasts: 0.08, volume: 0.5 }],
  /** One small step: a digit, a tab, a mark on a ruler. */
  tick: [{ from: 1500, to: 1100, lasts: 0.025, volume: 0.3 }],
  on: [{ from: 520, to: 800, lasts: 0.08, volume: 0.6 }],
  off: [{ from: 620, to: 400, lasts: 0.08, volume: 0.5 }],
  pop: [{ from: 340, to: 920, lasts: 0.09, volume: 0.8 }],
  /** Something is put down in its new place. */
  drop: [{ from: 300, to: 180, lasts: 0.08, volume: 0.9 }],
  remove: [{ from: 520, to: 190, lasts: 0.14, volume: 0.6 }],
  whoosh: [{ from: 240, to: 1300, lasts: 0.4, volume: 0.35 }],
  note: [{ from: 523, lasts: 0.16, volume: 0.6 }],
  success: [
    { from: 659, lasts: 0.12, volume: 0.5 },
    { from: 988, at: 0.09, lasts: 0.24, volume: 0.5 },
  ],
  error: [
    { from: 233, lasts: 0.12, volume: 0.8 },
    { from: 175, at: 0.11, lasts: 0.18, volume: 0.8 },
  ],
} as const satisfies Record<string, readonly Tone[]>;

export type SoundName = keyof typeof sounds;

/** Any two of these fit together, so a fast slide still sounds like a tune. */
const scale = [0, 2, 4, 7, 9];

/** How much higher a step is than the first one. */
export function pitchOf(step: number): number {
  const octave = Math.floor(step / scale.length);
  const place = step - octave * scale.length;
  return 2 ** (octave + (scale[place] ?? 0) / 12);
}
