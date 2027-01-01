export interface Spot {
  x: number;
  y: number;
}

/** Where the trail goes by itself: a slow loop that never looks the same twice. */
export const wanderAt = (seconds: number, width: number, height: number): Spot => ({
  x: width * (0.5 + 0.36 * Math.sin(seconds * 0.9)),
  y: height * (0.5 + 0.27 * Math.sin(seconds * 1.43 + 0.8)),
});

/** The places for new photos on the way from one place to another, `gap` pixels apart. */
export function stepsBetween(from: Spot, to: Spot, gap: number): Spot[] {
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  // After a leap only the last few would be seen.
  const count = Math.min(4, Math.floor(far / gap));
  return Array.from({ length: count }, (_, i) => {
    const part = (Math.floor(far / gap) - count + i + 1) * (gap / far);
    return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
  });
}
