import type { Heap } from './seasons.heap';
import { distanceToGust, type Gust } from './leaf.wind';

/** A leaf at its own place in a pile, in pixels. */
export interface LyingLeaf {
  /** From the start of the pile. */
  x: number;
  /** Above the line that the pile lies on. */
  up: number;
  /** A number that stays the same for this leaf. */
  place: number;
  /** How much of it has landed, from 0 to 1. */
  landed: number;
}

/** How far a leaf was moved from its place, and how fast it still goes. `y` is negative in the air. */
export interface Moved {
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  whirl: number;
  resting: boolean;
}

/** The part of the page that a pile covers. */
export interface Bed {
  width: number;
  /** How high the pile is at a place, in pixels. */
  heightAt: (x: number) => number;
}

/** Pixels around the pointer, and around a click, in which leaves move. */
const REACH = 38;
const BURST = 96;
/** A pointer that hardly moves stirs nothing. */
const SLOWEST = 40;
const GRAVITY = 520;
/** A leaf stays near its own place, so a pile never ends up at one side. */
const FARTHEST = 80;
/** The canvas ends above this. */
const HIGHEST = 48;

/** From 0.4 to 1. Some leaves are lighter than others, so they do not fly as one lump. */
const lightness = (place: number) => 0.4 + ((place * 61.8 + 0.5) % 1) * 0.6;

const piles = new WeakMap<Heap, Map<number, Moved>>();

/** The leaves of a pile that were ever moved. They stay moved when the theme changes. */
export function litterOf(heap: Heap): Map<number, Moved> {
  const known = piles.get(heap);
  if (known) return known;
  const litter = new Map<number, Moved>();
  piles.set(heap, litter);
  return litter;
}

function movedLeaf(litter: Map<number, Moved>, place: number): Moved {
  const known = litter.get(place);
  if (known) return known;
  const moved = { x: 0, y: 0, turn: 0, vx: 0, vy: 0, whirl: 0, resting: true };
  litter.set(place, moved);
  return moved;
}

/** The leaves near the pointer hop up and are taken along. `gust` is measured from the pile. */
export function stir(
  litter: Map<number, Moved>,
  leaves: readonly LyingLeaf[],
  gust: Gust,
  random: () => number,
) {
  const speed = Math.hypot(gust.vx, gust.vy);
  if (speed < SLOWEST) return;
  const strength = Math.min(1, speed / 900);
  for (const { x, up, place } of leaves) {
    const was = litter.get(place);
    const near = 1 - distanceToGust(x + (was?.x ?? 0), (was?.y ?? 0) - up, gust) / REACH;
    if (near <= 0) continue;
    const leaf = movedLeaf(litter, place);
    leaf.vx += (gust.vx * 0.36 * near * lightness(place) - leaf.vx) * 0.5;
    // Only a leaf that lies can jump, or it would climb as long as the pointer moves.
    if (leaf.resting) {
      leaf.vy = -(45 + 150 * strength) * (0.4 + 0.6 * near) * (0.7 + random() * 0.5);
      leaf.whirl = (Math.sign(gust.vx) || 1) * (2 + 7 * strength) * (0.5 + random());
    }
    leaf.resting = false;
  }
}

/** A click makes the leaves around it jump away from it. */
export function scatter(
  litter: Map<number, Moved>,
  leaves: readonly LyingLeaf[],
  at: { x: number; y: number },
  random: () => number,
) {
  for (const { x, up, place } of leaves) {
    const was = litter.get(place);
    const away = x + (was?.x ?? 0) - at.x;
    const near = 1 - Math.hypot(away, (was?.y ?? 0) - up - at.y) / BURST;
    if (near <= 0) continue;
    const leaf = movedLeaf(litter, place);
    leaf.vx = (Math.sign(away) || 1) * near * (110 + random() * 90);
    leaf.vy = -(90 + near * 130) * (0.7 + random() * 0.4);
    leaf.whirl = Math.sign(leaf.vx) * (4 + random() * 6);
    leaf.resting = false;
  }
}

/** Lets the leaves in the air come down. True as long as one of them moves. */
export function comeDown(
  litter: Map<number, Moved>,
  leaves: readonly LyingLeaf[],
  { width, heightAt }: Bed,
  seconds: number,
): boolean {
  let isMoving = false;
  for (const { x, up, place } of leaves) {
    const leaf = litter.get(place);
    if (!leaf || leaf.resting) continue;
    isMoving = true;
    leaf.vy += GRAVITY * seconds;
    leaf.x += leaf.vx * seconds;
    leaf.y += leaf.vy * seconds;
    leaf.turn += leaf.whirl * seconds;

    const farthest = FARTHEST * lightness(place);
    const from = Math.max(-farthest, -x);
    const to = Math.min(farthest, width - x);
    if (leaf.x < from || leaf.x > to) {
      leaf.x = Math.min(to, Math.max(from, leaf.x));
      leaf.vx *= -0.3;
    }
    if (up - leaf.y > HIGHEST) {
      leaf.y = up - HIGHEST;
      leaf.vy = Math.max(0, leaf.vy);
    }
    // Beside its place the pile may be lower, so it sinks a little further.
    const floor = Math.max(0, up - heightAt(x + leaf.x));
    const lies = leaf.y >= floor;
    if (lies) {
      leaf.y = floor;
      leaf.vy = leaf.vy > 90 ? leaf.vy * -0.25 : 0;
    }
    // The air slows a leaf down a little, and the leaves below it a lot.
    const slower = Math.exp(-(lies ? 11 : 1.6) * seconds);
    leaf.vx *= slower;
    leaf.whirl *= slower;
    if (lies && leaf.vy === 0 && Math.abs(leaf.vx) < 5) {
      leaf.vx = 0;
      leaf.whirl = 0;
      leaf.resting = true;
    }
  }
  return isMoving;
}
