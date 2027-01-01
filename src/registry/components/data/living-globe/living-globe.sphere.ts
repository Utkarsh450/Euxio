import { isLand } from './living-globe.land';

export type Point = readonly [x: number, y: number, z: number];

const RAD = Math.PI / 180;

/** A place on a ball of radius 1. North is up, and longitude 0 looks at you. */
export function pointAt(latitude: number, longitude: number): Point {
  const [up, round] = [latitude * RAD, longitude * RAD];
  return [Math.cos(up) * Math.sin(round), Math.sin(up), Math.cos(up) * Math.cos(round)];
}

/** Turns the ball around its axis, then leans it to you. */
export function turn([x, y, z]: Point, yaw: number, lean: number): Point {
  const [cosYaw, sinYaw, cosLean, sinLean] = [
    Math.cos(yaw),
    Math.sin(yaw),
    Math.cos(lean),
    Math.sin(lean),
  ];
  const [across, deep] = [x * cosYaw + z * sinYaw, z * cosYaw - x * sinYaw];
  return [across, y * cosLean - deep * sinLean, y * sinLean + deep * cosLean];
}

/** Where the sun stands straight above, good to about one degree. */
export function sunAt(time: number): Point {
  const date = new Date(time);
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (time - start) / 86_400_000;
  const latitude = -23.44 * Math.cos(((day + 10) / 365.25) * Math.PI * 2);
  return pointAt(latitude, 180 - (day % 1) * 360);
}

export const dot = (one: Point, two: Point) => one[0] * two[0] + one[1] * two[1] + one[2] * two[2];

export interface LandDot {
  at: Point;
  /** From 0 to 1. The highest ones are cities. */
  chance: number;
}

/** Dots on all land, as far apart near the poles as at the equator. */
export function landDots(step = 2.7): readonly LandDot[] {
  const dots: LandDot[] = [];
  for (let latitude = -84; latitude <= 84; latitude += step) {
    const around = Math.max(6, Math.round((360 / step) * Math.cos(latitude * RAD)));
    for (let index = 0; index < around; index += 1) {
      const longitude = (index / around) * 360 - 180;
      if (!isLand(latitude, longitude)) continue;
      const noise = Math.sin(latitude * 127.1 + longitude * 311.7) * 43_758.5453;
      dots.push({ at: pointAt(latitude, longitude), chance: noise - Math.floor(noise) });
    }
  }
  return dots;
}

/** The shorter way from one angle to another. */
export function shortWay(from: number, to: number): number {
  const way = (to - from) % (Math.PI * 2);
  if (way > Math.PI) return way - Math.PI * 2;
  return way < -Math.PI ? way + Math.PI * 2 : way;
}
