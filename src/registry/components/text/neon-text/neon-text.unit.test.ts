import { expect, it } from 'vitest';
import { strike, stutter } from './neon-text.flicker';

it('always ends with full light, soon', () => {
  for (const blinks of [strike, stutter]) {
    for (const roll of [0, 0.5, 0.999]) {
      const all = blinks(() => roll);
      expect(all.at(-1)).toEqual([1, 0]);
      expect(all.length).toBeGreaterThan(2);
      expect(all.reduce((sum, [, lasts]) => sum + lasts, 0)).toBeLessThan(1200);
      for (const [light] of all) {
        expect(light).toBeGreaterThan(0);
        expect(light).toBeLessThanOrEqual(1);
      }
    }
  }
});
