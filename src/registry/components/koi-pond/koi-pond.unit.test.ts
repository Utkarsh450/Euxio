import { expect, it } from 'vitest';
import { girth, JOINTS, newKoi, swim } from './koi-pond.motion';

const pond = { width: 600, height: 400 };
const FRAME = 1 / 60;

it('swims to the food, from anywhere', () => {
  for (const roll of [0.1, 0.5, 0.9]) {
    const koi = newKoi(pond, () => roll);
    const food = { x: 300, y: 60 };
    let seconds = 0;
    const far = () => Math.hypot((koi.spine[0]?.x ?? 0) - food.x, (koi.spine[0]?.y ?? 0) - food.y);
    while (far() > 13 && seconds < 12) {
      swim(koi, [koi], food, pond, 6, FRAME, Math.random);
      seconds += FRAME;
    }
    expect(seconds).toBeLessThan(8);
  }
});

it('keeps its body together and stays about the pond', () => {
  const school = Array.from({ length: 6 }, () => newKoi(pond, Math.random));
  for (let time = 0; time < 40; time += FRAME) {
    for (const koi of school) swim(koi, school, null, pond, 6, FRAME, Math.random);
  }
  for (const { spine } of school) {
    for (const [at, joint] of spine.slice(1).entries()) {
      const before = spine[at] ?? joint;
      expect(Math.hypot(joint.x - before.x, joint.y - before.y)).toBeCloseTo(6);
    }
    expect(spine[0]?.x).toBeGreaterThan(-100);
    expect(spine[0]?.x).toBeLessThan(700);
    expect(spine[0]?.y).toBeGreaterThan(-100);
    expect(spine[0]?.y).toBeLessThan(500);
  }
});

it('is thickest behind the head', () => {
  const widths = Array.from({ length: JOINTS }, (_, at) => girth(at));
  const thickest = widths.indexOf(Math.max(...widths));
  expect(thickest).toBeGreaterThan(1);
  expect(thickest).toBeLessThan(7);
  expect(widths.at(-1)).toBeLessThan(0.7);
});
