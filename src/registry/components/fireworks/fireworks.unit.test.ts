import { expect, it } from 'vitest';
import { burst, climb, glow, launch, shapes } from './fireworks.motion';

const FRAME = 1 / 60;

it('bursts close to the place you clicked, from any side', () => {
  for (const aside of [-60, 0, 60]) {
    const rocket = launch({ x: 200, y: 80 }, 400, 1, 0, aside);
    let seconds = 0;
    while (climb(rocket, FRAME) && seconds < 5) seconds += FRAME;
    expect(seconds).toBeLessThan(2);
    expect(Math.abs(rocket.x - 200)).toBeLessThan(6);
    expect(Math.abs(rocket.y - 80)).toBeLessThan(12);
  }
});

it('throws every shape to all sides, further with more power, and burns out', () => {
  for (const shape of shapes) {
    const widthOf = (power: number) => {
      const rocket = launch({ x: 0, y: 0 }, 400, power, 0, 0);
      const sparks = burst({ ...rocket, x: 0, y: 0 }, shape, 1, () => 0.5);
      for (let time = 0; time < 0.5; time += FRAME) for (const spark of sparks) glow(spark, FRAME);
      const places = sparks.map(({ x }) => x);
      expect(Math.min(...places)).toBeLessThan(-40);
      expect(Math.max(...places)).toBeGreaterThan(40);
      for (let time = 0; time < 4; time += FRAME) for (const spark of sparks) glow(spark, FRAME);
      expect(sparks.some((spark) => glow(spark, FRAME))).toBe(false);
      return Math.max(...places);
    };
    expect(widthOf(2)).toBeGreaterThan(widthOf(1));
  }
});
