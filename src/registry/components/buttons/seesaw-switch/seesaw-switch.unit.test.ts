import { expect, it } from 'vitest';
import { check, cross, flownAt, moon, pairUp, signsOf, sun } from './seesaw-switch.signs';
import { BOARD, cameraOf, lightAt, outlineOf } from './seesaw-switch.space';

it('has pictures that fit on one end', () => {
  for (const picture of [sun, moon, check, cross]) {
    expect(picture.length).toBeLessThanOrEqual(11);
    expect(new Set(picture.map((row) => row.length)).size).toBe(1);
    expect(picture[0]?.length).toBeLessThanOrEqual(17);
  }
});

it('uses every letter of both pictures once', () => {
  const flyers = pairUp(sun, moon);
  expect(flyers.filter(({ off }) => off)).toHaveLength(signsOf(sun).length);
  expect(flyers.filter(({ on }) => on)).toHaveLength(signsOf(moon).length);
  for (const { waits } of flyers) {
    expect(flownAt(0, waits)).toBe(0);
    expect(flownAt(1, waits)).toBe(1);
  }
});

it('lifts the end that is up, and lowers the other one', () => {
  const [flat, up] = [cameraOf(0, 0, 0), cameraOf(1, 0, 0)];
  const end = BOARD.long / 2;
  expect(up.onBoard(end, 0, 0).y).toBeLessThan(flat.onBoard(end, 0, 0).y - 10);
  expect(up.onBoard(-end, 0, 0).y).toBeGreaterThan(flat.onBoard(-end, 0, 0).y + 10);
  for (const { x, y } of outlineOf()) {
    expect(Math.abs(x)).toBeLessThanOrEqual(end + 1e-9);
    expect(Math.abs(y)).toBeLessThanOrEqual(BOARD.wide / 2 + 1e-9);
  }
});

it('lets light out only below the raised end, and it fades', () => {
  expect(lightAt(140, 0, 1)).toBeGreaterThan(0.5);
  expect(lightAt(140, 0, 0)).toBe(0);
  expect(lightAt(-100, 0, 1)).toBe(0);
  expect(lightAt(420, 0, 1)).toBe(0);
});
