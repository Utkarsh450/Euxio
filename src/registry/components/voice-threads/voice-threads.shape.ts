import type { VoiceState } from './voice-threads.types';

export interface Shape {
  /** The radius in rest, where 1 reaches the edge. */
  size: number;
  /** How deep the petals are: three wide ones and seven small ones. */
  wide: number;
  small: number;
  /** How far one thread is turned against the next. */
  twist: number;
  /** Turns in a second. */
  turn: number;
  /** How much of it follows the voice. */
  voice: number;
}

/** Each state is only another set of numbers, so any of them can melt into any other. */
export const shapes: Readonly<Record<VoiceState, Shape>> = {
  idle: { size: 0.6, wide: 0.02, small: 0, twist: 0.3, turn: 0.02, voice: 0 },
  listening: { size: 0.52, wide: 0.02, small: 0.08, twist: 0.7, turn: 0.03, voice: 0.55 },
  thinking: { size: 0.42, wide: 0.25, small: 0, twist: 4.2, turn: 0.2, voice: 0 },
  speaking: { size: 0.46, wide: 0.15, small: 0.03, twist: 1.3, turn: 0.08, voice: 1 },
};

/** How far a thread is from the middle at one angle. `part` is its place among the others, from 0 to 1. */
export function radiusAt(angle: number, part: number, time: number, loud: number, shape: Shape) {
  const turned = angle + (part - 0.5) * shape.twist;
  const heard = loud * shape.voice;
  const breath = 0.02 * Math.sin(time * 1.3 + part * 2);
  return (
    shape.size +
    breath +
    (part - 0.5) * 0.12 +
    (shape.wide + heard * 0.16) * Math.sin(turned * 3 + time * 0.6) +
    (shape.small + heard * 0.07) * Math.sin(turned * 7 - time * 1.7 + part * 3) +
    heard * 0.08
  );
}

export const clampLevel = (level: number) =>
  Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0;
