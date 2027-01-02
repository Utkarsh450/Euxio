export interface Spot {
  x: number;
  y: number;
  /** The way it runs here. */
  angle: number;
}

const line = (from: readonly [number, number], angle: number) => (far: number) => ({
  x: from[0] + Math.cos(angle) * far,
  y: from[1] + Math.sin(angle) * far,
  angle,
});

/** The line around a box with round ends. It starts at the top in the middle and runs clockwise. */
export function fuseOf(x: number, y: number, width: number, height: number) {
  const round = Math.min(width, height) / 2;
  const side = width - round * 2;
  const tall = height - round * 2;
  const turn = (Math.PI / 2) * round;
  const right = x + width;
  const bottom = y + height;
  const bend = (at: readonly [number, number], from: number) => (far: number) => {
    const now = from + far / round;
    return {
      x: at[0] + Math.cos(now) * round,
      y: at[1] + Math.sin(now) * round,
      angle: now + Math.PI / 2,
    };
  };
  const parts = [
    { size: side / 2, at: line([x + width / 2, y], 0) },
    { size: turn, at: bend([right - round, y + round], -Math.PI / 2) },
    { size: tall, at: line([right, y + round], Math.PI / 2) },
    { size: turn, at: bend([right - round, bottom - round], 0) },
    { size: side, at: line([right - round, bottom], Math.PI) },
    { size: turn, at: bend([x + round, bottom - round], Math.PI / 2) },
    { size: tall, at: line([x, bottom - round], -Math.PI / 2) },
    { size: turn, at: bend([x + round, y + round], Math.PI) },
    { size: side / 2, at: line([x + round, y], 0) },
  ];
  const long = parts.reduce((sum, { size }) => sum + size, 0);
  return {
    long,
    at(far: number): Spot {
      let left = Math.max(0, Math.min(long, far));
      for (const part of parts) {
        if (left <= part.size) return part.at(left);
        left -= part.size;
      }
      return { x: x + width / 2, y, angle: 0 };
    },
  };
}
