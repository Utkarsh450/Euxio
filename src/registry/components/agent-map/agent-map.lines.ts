import type { Box } from '@/registry/core/box';
import type { MapLink } from './agent-map.types';

const ROUND = 7;

const at = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Draws through all corners, and rounds each of them a little. */
function draw(corners: readonly (readonly [x: number, y: number])[]): string {
  return corners
    .map(([x, y], index) => {
      const [before, after] = [corners[index - 1], corners[index + 1]];
      if (!before) return `M${at(x, y)}`;
      if (!after) return `L${at(x, y)}`;
      const near = ([toX, toY]: readonly [number, number]) => {
        const far = Math.hypot(toX - x, toY - y) || 1;
        const part = Math.min(ROUND, far / 2) / far;
        return at(x + (toX - x) * part, y + (toY - y) * part);
      };
      return `L${near(before)}Q${at(x, y)} ${near(after)}`;
    })
    .join('');
}

/**
 * A line with square turns between two cards, as on a circuit board. `lane` moves its middle a
 * little, so lines beside each other don't lie on top of each other.
 */
export function pathBetween(from: Box, to: Box, lane = 0): string {
  const [startX, startY] = [from.x + from.width, from.y + from.height / 2];
  const [endX, endY] = [to.x, to.y + to.height / 2];
  if (Math.abs(endY - startY) < 1)
    return draw([
      [startX, startY],
      [endX, endY],
    ]);
  const middle = (startX + endX) / 2 + lane;
  return draw([
    [startX, startY],
    [middle, startY],
    [middle, endY],
    [endX, endY],
  ]);
}

/** On a narrow board the cards stand below each other. Lines run beside them, never through them. */
export function pathBeside(from: Box, to: Box, lane: number): string {
  const [startY, endY] = [from.y + from.height / 2, to.y + to.height / 2];
  const edge = Math.min(from.x, to.x) - lane;
  return draw([
    [from.x, startY + lane / 3],
    [edge, startY + lane / 3],
    [edge, endY - lane / 3],
    [to.x, endY - lane / 3],
  ]);
}

/** Busy lines carry more pixels, and faster ones. */
export function trafficOf(rate: number) {
  if (rate <= 0) return { pixels: 0, seconds: 0 };
  return { pixels: Math.min(4, 1 + Math.floor(rate / 8)), seconds: Math.max(1.3, 3.4 - rate / 12) };
}

/** Everything that talks to a node, the busiest first. */
export function talksOf(id: string, links: readonly MapLink[]) {
  return links
    .filter(({ from, to }) => from === id || to === id)
    .toSorted((one, two) => two.rate - one.rate)
    .map((link) => ({
      ...link,
      other: link.from === id ? link.to : link.from,
      calls: link.from === id,
    }));
}
