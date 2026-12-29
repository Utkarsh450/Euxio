/** Cards behind these stay hidden until they move forward. */
export const VISIBLE_CARDS = 4;

const SWIPE_DISTANCE = 60;
const SWIPE_SPEED = 400;

/** Keeps any number inside the list, wrapping at both ends. */
export function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/** 0 is the front card, 1 the card behind it, and so on. */
export function depthOf(position: number, front: number, count: number): number {
  return wrapIndex(position - front, count);
}

export function cardPlacement(depth: number, spread: number, tilt: boolean) {
  const step = Math.min(depth, VISIBLE_CARDS - 1);
  return {
    x: `${step * 20 * spread}%`,
    y: `${step * -11.5 * spread}%`,
    // What a 1000px perspective does to cards that sit 70px behind each other.
    scale: 1 / (1 + step * 0.07),
    skewY: tilt ? 6 : 0,
    opacity: depth < VISIBLE_CARDS ? 1 : 0,
  };
}

/** Left goes to the next card and right to the previous one. 0 means the swipe was too small. */
export function swipeStep(distance: number, speed: number): -1 | 0 | 1 {
  const swiped = Math.abs(distance) > SWIPE_DISTANCE || Math.abs(speed) > SWIPE_SPEED;
  if (!swiped) return 0;
  return (Math.abs(distance) > SWIPE_DISTANCE ? distance : speed) < 0 ? 1 : -1;
}
