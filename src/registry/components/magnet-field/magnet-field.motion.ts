export interface Needle {
  x: number;
  y: number;
  /** Radians, not limited to one turn. */
  angle: number;
  speed: number;
}

export interface Magnet {
  x: number;
  y: number;
  angle: number;
}

/** The magnet has a body, so the field never becomes endless in its middle. */
const BODY = 60;

export function layNeedles(width: number, height: number, gap: number): Needle[] {
  const columns = Math.max(1, Math.floor(width / gap));
  const rows = Math.max(1, Math.floor(height / gap));
  const left = (width - (columns - 1) * gap) / 2;
  const top = (height - (rows - 1) * gap) / 2;
  return Array.from({ length: columns * rows }, (_, at) => ({
    x: left + (at % columns) * gap,
    y: top + Math.floor(at / columns) * gap,
    angle: 0,
    speed: 0,
  }));
}

/** The field of a bar magnet: its direction, its strength from 0 to 1, and the nearer pole from -1 to 1. */
export function fieldAt(magnet: Magnet, x: number, y: number) {
  const awayX = x - magnet.x;
  const awayY = y - magnet.y;
  const far = Math.hypot(awayX, awayY, BODY);
  const [alongX, alongY] = [Math.cos(magnet.angle), Math.sin(magnet.angle)];
  const along = (awayX * alongX + awayY * alongY) / far;
  const fieldX = (3 * along * awayX) / far - alongX;
  const fieldY = (3 * along * awayY) / far - alongY;
  return {
    angle: Math.atan2(fieldY, fieldX),
    strength: 1 / (1 + (far / 230) ** 3),
    pole: along,
  };
}

/** Swings a needle to an angle, on the shorter way round. Returns whether it still moves. */
export function swing(needle: Needle, goal: number, seconds: number, strength: number): boolean {
  const round = Math.PI * 2;
  const off = goal - needle.angle;
  let way = off - Math.round(off / round) * round;
  const target = needle.angle + way;
  const pull = 60 + 160 * strength;
  const steps = Math.max(1, Math.round(seconds * 120));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    way = target - needle.angle;
    needle.speed += (way * pull - needle.speed * 9) * time;
    needle.angle += needle.speed * time;
  }
  if (Math.abs(way) + Math.abs(needle.speed) * 0.1 > 0.004) return true;
  needle.angle = target;
  needle.speed = 0;
  return false;
}
