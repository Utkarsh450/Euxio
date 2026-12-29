import { expect, it } from 'vitest';
import {
  sewSequins,
  strokeSequins,
  turnSequin,
  waveSequins,
  type Sequin,
} from './sequin-wall.grid';

const sew = () => sewSequins(400, 200, 20, (x) => x > 300);
const settle = (sequins: Sequin[], seconds: number) => {
  for (let time = 0; time < seconds; time += 1 / 60) {
    for (const sequin of sequins) turnSequin(sequin, 1 / 60);
  }
};
const backs = (sequins: Sequin[]) => sequins.filter(({ angle }) => angle === Math.PI).length;

it('covers the wall and shows the picture', () => {
  const sequins = sew();
  expect(Math.max(...sequins.map(({ x }) => x))).toBeGreaterThanOrEqual(400);
  expect(Math.max(...sequins.map(({ y }) => y))).toBeGreaterThanOrEqual(200);
  for (const { x, angle } of sequins) expect(angle).toBe(x > 300 ? Math.PI : 0);
  expect(sequins.some((sequin) => turnSequin(sequin, 1 / 60))).toBe(false);
});

it('turns only what is stroked, and back with a stroke the other way', () => {
  const sequins = sew();
  const before = backs(sequins);
  const [left, right] = [
    { x: 50, y: 100 },
    { x: 200, y: 100 },
  ];
  const turned = strokeSequins(sequins, left, right, 30);
  expect(turned).toBeGreaterThan(10);
  settle(sequins, 2);
  expect(backs(sequins)).toBe(before + turned);
  expect(sequins.filter(({ x, y, side }) => x < 300 && y > 140 && side === 1)).toEqual([]);
  strokeSequins(sequins, right, left, 30);
  settle(sequins, 2);
  expect(backs(sequins)).toBe(before);
});

it('brings the picture back with a wave, the near ones first, then turns it over', () => {
  const sequins = sew();
  strokeSequins(sequins, { x: 0, y: 100 }, { x: 290, y: 100 }, 60);
  settle(sequins, 2);
  waveSequins(sequins, { x: 0, y: 100 }, 400);
  settle(sequins, 0.35);
  expect(sequins.some(({ x, y, angle }) => x < 30 && Math.abs(y - 100) < 10 && angle < 1)).toBe(
    true,
  );
  settle(sequins, 3);
  expect(sequins.every(({ angle, home }) => angle === home * Math.PI)).toBe(true);
  waveSequins(sequins, { x: 0, y: 100 }, 400);
  settle(sequins, 4);
  expect(sequins.every(({ angle, home }) => angle === (1 - home) * Math.PI)).toBe(true);
});
