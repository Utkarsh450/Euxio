import { expect, it } from 'vitest';
import { facing, hitAt, pointOf, tilesOf, turned, turnOf } from './photo-planet.places';

it('covers the planet, and uses every picture', () => {
  for (const count of [3, 9, 16]) {
    const tiles = tilesOf(count);
    expect(tiles.length).toBeGreaterThan(40);
    expect(new Set(tiles.map(({ picture }) => picture)).size).toBe(count);
  }
});

it('finds each picture where it is seen', () => {
  const tiles = tilesOf(9);
  const turn = turnOf(0.7, 0.3);
  let found = 0;
  for (const [i, tile] of tiles.entries()) {
    const [x, y, z] = turned(turn, pointOf(tile));
    if (z < 0.3) continue;
    found += 1;
    expect(hitAt(tiles, turn, x, y)).toBe(i);
  }
  expect(found).toBeGreaterThan(10);
  expect(hitAt(tiles, turn, 1.2, 0)).toBe(-1);
});

it('turns a picture to the front, the short way', () => {
  for (const tile of tilesOf(9)) {
    const to = facing(tile, 9);
    const [x, y, z] = turned(turnOf(to.yaw, to.tip), pointOf(tile));
    expect([x, y, z].map((one) => Math.round(one * 1000) / 1000 + 0)).toEqual([0, 0, 1]);
    expect(Math.abs(to.yaw - 9)).toBeLessThanOrEqual(Math.PI + 1e-9);
  }
});
