import { dropIndex, type Spot } from './task-board.moves';

/** The space between cards, in pixels. Matches `gap-2` in the styles. */
const GAP = 8;

/** Where an element really belongs, even while an animation still moves it. */
export function placeIn(root: HTMLElement, element: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: Element | null = element;
  while (node instanceof HTMLElement && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  return { x, y };
}

/** The spot under the middle of the dragged card, both counted from the corner of the board. */
export function spotAt(
  root: HTMLElement,
  id: string,
  middle: { x: number; y: number },
): Spot | null {
  let best: { list: HTMLElement; top: number; distance: number } | null = null;
  for (const list of root.querySelectorAll<HTMLElement>('[data-column]')) {
    const { x, y } = placeIn(root, list);
    const distance = Math.abs(middle.x - (x + list.offsetWidth / 2));
    if (!best || distance < best.distance) best = { list, top: y, distance };
  }
  if (!best) return null;
  const heights = Array.from(best.list.querySelectorAll<HTMLElement>('[data-card]'))
    .filter((card) => card.dataset['card'] !== id)
    .map((card) => card.offsetHeight);
  return {
    columnId: best.list.dataset['column'] ?? '',
    index: dropIndex(heights, GAP, middle.y - best.top),
  };
}
