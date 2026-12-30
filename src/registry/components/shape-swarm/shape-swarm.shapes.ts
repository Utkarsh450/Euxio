import type { SwarmShape } from './shape-swarm.types';

export type Point = readonly [x: number, y: number, z: number];
const { PI, cos, sin, sqrt, abs, acos } = Math;
const round = PI * 2;

/** The same number for the same grain, from 0 to 1, so a shape never flickers. */
export function luck(grain: number, turn: number): number {
  let mixed = Math.imul(grain + 1, 0x9e3779b1) ^ Math.imul(turn + 7, 0x85ebca77);
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0xc2b2ae3d);
  mixed ^= mixed >>> 13;
  return (mixed >>> 8) / 0x1000000;
}

/** Where a grain belongs. Every shape fits in a ball with a radius of about 1. */
const shapes: Record<SwarmShape, (grain: number, part: number) => Point> = {
  planet(grain, part) {
    if (luck(grain, 0) < 0.42) {
      const far = 0.86 + 0.42 * sqrt(luck(grain, 1));
      // Two gaps in the rings.
      const gap = abs(far - 1.08) < 0.022 ? 0.05 : 0;
      const angle = luck(grain, 2) * round;
      const [x, z] = [cos(angle) * (far + gap), sin(angle) * (far + gap)];
      return [x, x * 0.34 + (luck(grain, 3) - 0.5) * 0.012, z];
    }
    const up = 1 - 2 * part;
    const angle = grain * 2.399963;
    const wide = sqrt(1 - up * up) * 0.58;
    return [cos(angle) * wide, up * 0.58, sin(angle) * wide];
  },
  heart(grain) {
    // A flat heart, and thick where it is far from its edge.
    const angle = luck(grain, 0) * round;
    const fill = luck(grain, 1) ** 0.4;
    const x = 16 * sin(angle) ** 3;
    const y = 13 * cos(angle) - 5 * cos(2 * angle) - 2 * cos(3 * angle) - cos(4 * angle);
    const deep = sqrt(1 - fill * fill) * (luck(grain, 2) < 0.5 ? -1 : 1);
    return [(x * fill) / 17, ((y + 2.5) * fill) / 17, deep * 0.42];
  },
  helix(grain, part) {
    const along = part * 2 - 1;
    const angle = along * 6.6;
    const kind = luck(grain, 0);
    const spread = () => (luck(grain, 4) - 0.5) * 0.05;
    if (kind < 0.24) {
      // The steps between both strands.
      const step = Math.round(along * 11) / 11;
      const at = luck(grain, 1) * 2 - 1;
      return [cos(step * 6.6) * 0.4 * at, step * 1.1, sin(step * 6.6) * 0.4 * at];
    }
    const strand = kind < 0.62 ? 0 : PI;
    const thick = luck(grain, 2) * round;
    return [
      cos(angle + strand) * 0.42 + cos(thick) * 0.05,
      along * 1.12 + spread(),
      sin(angle + strand) * 0.42 + sin(thick) * 0.05,
    ];
  },
  knot(grain, part) {
    const angle = part * round;
    const at = (turn: number): Point => {
      const wide = 0.7 + 0.3 * cos(3 * turn);
      return [wide * cos(2 * turn), wide * sin(2 * turn), 0.4 * sin(3 * turn)];
    };
    const thick = luck(grain, 1) * round;
    const [x, y, z] = at(angle);
    const out = cos(thick) * 0.115;
    return [x + cos(2 * angle) * out, y + sin(2 * angle) * out, z + sin(thick) * 0.115];
  },
  wave(grain) {
    const x = luck(grain, 0) * 2 - 1;
    const z = luck(grain, 1) * 2 - 1;
    return [x * 1.25, 0.24 * sin(x * 4.2 + z * 1.6) + 0.13 * cos(z * 5.2 - x * 2), z * 0.95];
  },
  star(grain, part) {
    // A ball that is pulled out along six ways.
    const up = 1 - 2 * part;
    const angle = grain * 2.399963;
    const wide = sin(acos(up));
    const way: Point = [cos(angle) * wide, up, sin(angle) * wide];
    const sharp = Math.max(...way.map(abs)) ** 9;
    const far = 0.3 + 0.86 * sharp;
    return [way[0] * far, way[1] * far, way[2] * far];
  },
};

/** The places of all grains, three numbers for each. */
export function layOut(shape: SwarmShape, count: number): Float32Array {
  const places = new Float32Array(count * 3);
  for (let grain = 0; grain < count; grain += 1) {
    places.set(shapes[shape](grain, (grain + 0.5) / count), grain * 3);
  }
  return places;
}
