const POINTS = 36;

export interface Pool {
  x: number;
  y: number;
  /** From 0, dry, to 1, all of it is wet. */
  level: number;
  width: number;
  height: number;
}

const at = (value: number) => Math.round(value * 10) / 10;

/** The outline of the liquid as an SVG path. It is rough while it spreads, and drops run ahead of it. */
export function liquidPath({ x, y, level, width, height }: Pool): string {
  if (level <= 0.002) return 'M0 0Z';
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const full = level * (reach * 1.16 + 4);
  // Calm at both ends, and wild on the way.
  const rough = Math.sin(Math.min(1, level) * Math.PI) * 0.17;
  const spot = (turn: number, far: number) =>
    `${at(x + Math.cos(turn) * far)} ${at(y + Math.sin(turn) * far)}`;
  const farAt = (turn: number) =>
    full *
    (1 +
      rough *
        (0.55 * Math.sin(turn * 3 + level * 7) +
          0.35 * Math.sin(turn * 5 - level * 9 + 1) +
          0.25 * Math.sin(turn * 8 + level * 5 + 2)));
  const outline = Array.from({ length: POINTS }, (_, i) => {
    const turn = (i / POINTS) * Math.PI * 2;
    const half = ((i + 0.5) / POINTS) * Math.PI * 2;
    return `${spot(turn, farAt(turn))} ${spot(half, (farAt(turn) + farAt(half)) / 2)}`;
  });
  const drops = [0.4, 1.7, 2.9, 3.8, 5.2].map((turn, i) => {
    const size = at(Math.max(0, rough * (20 + i * 5)));
    const far = farAt(turn) + size * 1.9;
    const [cx, cy] = [at(x + Math.cos(turn) * far), at(y + Math.sin(turn) * far)];
    return size < 0.4
      ? ''
      : `M${at(cx - size)} ${cy}a${size} ${size} 0 1 0 ${at(size * 2)} 0a${size} ${size} 0 1 0 ${at(-size * 2)} 0Z`;
  });
  return `M${outline.join('L')}Z${drops.join('')}`;
}
