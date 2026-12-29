import { expect, it } from 'vitest';
import { pitchOf, sounds } from './sound.notes';

it('keeps every sound short and quiet', () => {
  for (const tones of Object.values<readonly { lasts: number; at?: number; volume?: number }[]>(
    sounds,
  )) {
    for (const { lasts, at = 0, volume = 1 } of tones) {
      expect(at + lasts).toBeLessThanOrEqual(0.4);
      expect(volume).toBeLessThanOrEqual(1);
    }
  }
});

it('climbs with every step', () => {
  expect(pitchOf(0)).toBe(1);
  expect(pitchOf(5)).toBe(2);
  expect(pitchOf(-5)).toBe(0.5);
  for (let step = 0; step < 12; step += 1) expect(pitchOf(step + 1)).toBeGreaterThan(pitchOf(step));
});
