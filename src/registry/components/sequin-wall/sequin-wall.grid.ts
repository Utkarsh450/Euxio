export interface Sequin {
  x: number;
  y: number;
  /** Radians. 0 shows the front, PI the back. */
  angle: number;
  speed: number;
  /** The side it turns to: 0 or 1. */
  side: number;
  /** The side it has in the picture. */
  home: number;
  /** Seconds until it turns to `side`. */
  wait: number;
  /** No two hang exactly alike. From -1 to 1. */
  grain: number;
}

/** Rows that lie on each other like the tiles of a roof. */
export function sewSequins(
  width: number,
  height: number,
  size: number,
  isWritten: (x: number, y: number) => boolean,
): Sequin[] {
  const step = size * 0.82;
  const rows = Math.ceil(height / step) + 1;
  const columns = Math.ceil(width / size) + 1;
  return Array.from({ length: rows * columns }, (_, at) => {
    const row = Math.floor(at / columns);
    const x = (at % columns) * size + (row % 2 === 0 ? 0 : size / 2);
    const y = row * step;
    const home = isWritten(x, y) ? 1 : 0;
    const roll = Math.sin(at * 127.1 + row * 311.7) * 43758.5453;
    const grain = (roll - Math.floor(roll)) * 2 - 1;
    return { x, y, angle: home * Math.PI, speed: 0, side: home, home, wait: 0, grain };
  });
}

/** Turns a sequin toward its side, with a little swing. Returns whether it still moves. */
export function turnSequin(sequin: Sequin, seconds: number): boolean {
  if (sequin.wait > 0) {
    sequin.wait -= seconds;
    return true;
  }
  const goal = sequin.side * Math.PI;
  if (sequin.angle === goal && sequin.speed === 0) return false;
  const steps = Math.max(1, Math.round(seconds * 240));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    sequin.speed += ((goal - sequin.angle) * 240 - sequin.speed * 17) * time;
    sequin.angle += sequin.speed * time;
  }
  if (Math.abs(goal - sequin.angle) + Math.abs(sequin.speed) * 0.05 < 0.01) {
    sequin.angle = goal;
    sequin.speed = 0;
  }
  return true;
}

interface Place {
  x: number;
  y: number;
}

/** A stroke down or to the right shows the back, the other way shows the front. */
export function strokeSequins(sequins: readonly Sequin[], from: Place, to: Place, reach: number) {
  const way = { x: to.x - from.x, y: to.y - from.y };
  const long = way.x ** 2 + way.y ** 2;
  if (long === 0) return 0;
  const side = way.x + way.y * 1.4 > 0 ? 1 : 0;
  let turned = 0;
  for (const sequin of sequins) {
    if (sequin.side === side) continue;
    const along = ((sequin.x - from.x) * way.x + (sequin.y - from.y) * way.y) / long;
    const part = Math.max(0, Math.min(1, along));
    const off = Math.hypot(sequin.x - from.x - way.x * part, sequin.y - from.y - way.y * part);
    if (off > reach) continue;
    sequin.side = side;
    sequin.wait = 0;
    turned += 1;
  }
  return turned;
}

/** A wave from a place. It brings the picture back, or turns the picture over when it is there. */
export function waveSequins(sequins: readonly Sequin[], from: Place, pace: number) {
  const tidy = sequins.every(({ side, home }) => side === home);
  for (const sequin of sequins) {
    const side = tidy ? 1 - sequin.home : sequin.home;
    if (side === sequin.side) continue;
    sequin.side = side;
    sequin.wait = Math.hypot(sequin.x - from.x, sequin.y - from.y) / pace;
  }
}
