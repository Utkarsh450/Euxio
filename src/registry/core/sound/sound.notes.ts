/** The body of a sound: a short note that can slide. */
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
  /** Seconds until it is loud. Leave it out for anything that is struck. */
  rises?: number;
  /** A triangle is a little woodier than a sine. */
  wave?: 'sine' | 'triangle';
}

/** The touch of a sound: a grain of noise, like a nail on glass. Without it a tone is only a beep. */
export interface Hit {
  /** The middle of the noise in hertz, and where it goes when it sweeps. */
  noise: number;
  to?: number;
  at?: number;
  lasts: number;
  volume?: number;
  rises?: number;
}

export type Voice = Tone | Hit;

/** Every sound is a few short voices, so there are no audio files to download or to license. */
export const sounds = {
  /** A menu, a calendar or a message appears. */
  open: [
    { from: 310, to: 620, lasts: 0.09, volume: 0.6 },
    { noise: 2600, lasts: 0.012, volume: 0.22 },
  ],
  /** One small step: a digit, a tab, a mark on a ruler. */
  tick: [
    { from: 1480, to: 1020, lasts: 0.028, volume: 0.24 },
    { noise: 3800, lasts: 0.01, volume: 0.42 },
  ],
  on: [
    { from: 400, to: 690, lasts: 0.085, volume: 0.62, wave: 'triangle' },
    { noise: 2900, lasts: 0.012, volume: 0.36 },
  ],
  off: [
    { from: 540, to: 300, lasts: 0.085, volume: 0.56, wave: 'triangle' },
    { noise: 1900, lasts: 0.014, volume: 0.36 },
  ],
  /** A bubble: it leaps up and is gone. */
  pop: [
    { from: 260, to: 940, lasts: 0.075, volume: 0.9 },
    { noise: 1500, lasts: 0.009, volume: 0.3 },
  ],
  /** Something is put down in its new place, on wood. */
  drop: [
    { from: 230, to: 96, lasts: 0.12, volume: 1 },
    { noise: 950, lasts: 0.018, volume: 0.5 },
  ],
  remove: [
    { from: 470, to: 140, lasts: 0.13, volume: 0.6, wave: 'triangle' },
    { noise: 2400, to: 600, lasts: 0.09, volume: 0.28 },
  ],
  /** Air, with hardly any note in it. */
  whoosh: [
    { from: 150, to: 330, lasts: 0.34, volume: 0.16, rises: 0.16 },
    { noise: 420, to: 2600, lasts: 0.38, volume: 1, rises: 0.17 },
  ],
  /** A small wooden bar, struck once. */
  note: [
    { from: 523, lasts: 0.26, volume: 0.6 },
    { from: 2092, lasts: 0.05, volume: 0.16 },
    { noise: 2200, lasts: 0.008, volume: 0.24 },
  ],
  success: [
    { from: 659, lasts: 0.2, volume: 0.36 },
    { noise: 2600, lasts: 0.008, volume: 0.22 },
    { from: 988, at: 0.085, lasts: 0.31, volume: 0.38 },
    { noise: 3200, at: 0.085, lasts: 0.008, volume: 0.22 },
  ],
  error: [
    { from: 220, to: 196, lasts: 0.11, volume: 0.55, wave: 'triangle' },
    { noise: 700, lasts: 0.016, volume: 0.4 },
    { from: 165, to: 147, at: 0.11, lasts: 0.17, volume: 0.55, wave: 'triangle' },
    { noise: 560, at: 0.11, lasts: 0.016, volume: 0.4 },
  ],
} as const satisfies Record<string, readonly Voice[]>;

export type SoundName = keyof typeof sounds;

/** Any two of these fit together, so a fast slide still sounds like a tune. */
const scale = [0, 2, 4, 7, 9];

/** How much higher a step is than the first one. */
export function pitchOf(step: number): number {
  const octave = Math.floor(step / scale.length);
  const place = step - octave * scale.length;
  return 2 ** (octave + (scale[place] ?? 0) / 12);
}
