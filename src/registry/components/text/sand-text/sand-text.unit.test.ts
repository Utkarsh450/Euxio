import { describe, expect, it } from 'vitest';
import { findHomes, mixPairs, burst, moveGrains, pourGrains } from './sand-text.grains';

/** A picture where the left half is covered. */
function halfCovered(width: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width / 2; x += 1) pixels[(y * width + x) * 4 + 3] = 255;
  }
  return pixels;
}
const settle = (grains: ReturnType<typeof pourGrains>, seconds: number) => {
  let moving = true;
  for (let time = 0; time < seconds; time += 1 / 60) moving = moveGrains(grains, 1 / 60, null);
  return moving;
};

describe('finding places', () => {
  it('only uses covered places, and never too many', () => {
    const { homes, size } = findHomes(halfCovered(80, 40), 80, 40, 100);
    expect(homes.length / 2).toBeLessThanOrEqual(100);
    expect(homes.length / 2).toBeGreaterThan(50);
    expect(size).toBe(4);
    expect(Math.max(...homes.filter((_, at) => at % 2 === 0))).toBeLessThan(40);
  });

  it('accepts an empty picture', () => {
    expect(findHomes(new Uint8ClampedArray(400), 10, 10, 100).homes).toEqual([]);
  });

  it('mixes places without losing one or splitting a pair', () => {
    const pairs = Array.from({ length: 40 }, (_, at) => Math.floor(at / 2) * 10 + (at % 2));
    const mixed = mixPairs(pairs, () => 0.3);
    expect([...mixed]).not.toEqual(pairs);
    expect([...mixed].toSorted((a, b) => a - b)).toEqual(pairs);
    for (let at = 0; at < mixed.length; at += 2) {
      expect((mixed[at + 1] ?? 0) - (mixed[at] ?? 0)).toBe(1);
    }
  });
});

describe('moving', () => {
  it('brings every grain home, and then rests', () => {
    const grains = pourGrains(Float32Array.from([10, 10, 50, 20]), null, (value) => value + 200);
    expect(moveGrains(grains, 1 / 60, null)).toBe(true);
    expect(settle(grains, 3)).toBe(false);
    for (const [at, value] of grains.home.entries()) {
      expect(Math.abs((grains.place[at] ?? 0) - value)).toBeLessThan(0.5);
    }
  });

  it('is pushed away by the pointer, and only within its reach', () => {
    const grains = pourGrains(Float32Array.from([10, 0, 500, 0]), null, (value) => value);
    for (let frame = 0; frame < 30; frame += 1)
      moveGrains(grains, 1 / 60, { x: 0, y: 0, reach: 90, pull: false });
    expect(grains.place[0]).toBeGreaterThan(30);
    expect(grains.place[2]).toBe(500);
  });

  it('stays calm on a slow device', () => {
    const grains = pourGrains(Float32Array.from([0, 0]), null, () => 900);
    for (let frame = 0; frame < 100; frame += 1) {
      moveGrains(grains, 0.05, null);
      expect(Math.abs(grains.place[0] ?? 0)).toBeLessThan(901);
    }
    expect(Math.abs(grains.place[0] ?? 9)).toBeLessThan(0.5);
  });

  it('starts a new word from the old grains, whether there are more or fewer', () => {
    const old = pourGrains(Float32Array.from([1, 2, 3, 4]), null, (value) => value);
    const more = pourGrains(new Float32Array(6), old, () => -1);
    expect([...more.place]).toEqual([1, 2, 3, 4, 1, 2]);
    expect(pourGrains(new Float32Array(2), old, () => -1).count).toBe(1);
  });
});

it('gathers around a held pointer, and flies apart when it lets go', () => {
  const grains = pourGrains(Float32Array.from([0, 0, 40, 0, 20, 30]), null, (value) => value);
  const held = { x: 60, y: 60, reach: 60, pull: true };
  const spreadOf = () => Math.hypot((grains.place[0] ?? 0) - 60, (grains.place[1] ?? 0) - 60);
  const before = spreadOf();
  for (let frame = 0; frame < 40; frame += 1) moveGrains(grains, 1 / 60, held);
  expect(spreadOf()).toBeLessThan(before);
  const calm = Math.hypot(grains.speed[2] ?? 0, grains.speed[3] ?? 0);
  burst(grains, held, () => 0.5);
  expect(Math.hypot(grains.speed[2] ?? 0, grains.speed[3] ?? 0)).toBeGreaterThan(calm);
  for (let frame = 0; frame < 600; frame += 1) moveGrains(grains, 1 / 60, null);
  expect([...grains.place]).toEqual([0, 0, 40, 0, 20, 30]);
});
