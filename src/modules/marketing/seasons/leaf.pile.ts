import type { LyingLeaf } from './leaf.litter';
import { litterOf } from './leaf.litter';
import { playWith } from './leaf.play';
import { createLeaves } from './leaf.sprite';
import type { LeafSeason, Theme } from './leaf.shapes';
import { COLUMN, type Heap } from './seasons.heap';
import type { Material } from './seasons.material';
import { BLOCK } from './snow.ground';

/** Pixels between two leaves lying on a card, and blocks between two on the ground. */
const APART = 9;
const GROUND_APART = 4;
const GROUND_LAYERS = 6;
/** Room above a card for leaves that jump. */
const ROOM = 60;

/** The same number for the same place, so a leaf stays put while others land. */
function chance(place: number) {
  const value = Math.sin(place * 91.345 + 4.1) * 43758.5453;
  return value - Math.floor(value);
}

/** How a leaf lies at a place. Flat ones look more at rest than upright ones. */
const lying = (place: number) => ({
  shape: chance(place),
  color: chance(place + 0.3),
  angle: chance(place + 0.6) * Math.PI * 2,
  open: 0.5 + chance(place + 0.8) * 0.5,
});

/** The leaves along the edge of a card. */
export function leavesOnEdge({ heights }: Heap): LyingLeaf[] {
  const leaves: LyingLeaf[] = [];
  for (let at = 0; (at + 0.5) * APART < heights.length * COLUMN; at += 1) {
    const x = (at + 0.2 + chance(at + 0.1) * 0.6) * APART;
    const height = heights[Math.floor(x / COLUMN)] ?? 0;
    for (let layer = 0; layer < 3; layer += 1) {
      // Each layer needs a higher pile, and some places stay empty.
      const landed = Math.min(1, height - 2 - layer * 4 - chance(at + 0.4) * 3);
      if (landed > 0) leaves.push({ x, up: layer * 4, place: at + layer * 0.37, landed });
    }
  }
  return leaves;
}

/** The leaves on the ground, from the top of the pile down, so the lowest ones lie in front. */
export function leavesOnGround({ heights }: Heap): LyingLeaf[] {
  const leaves: LyingLeaf[] = [];
  const places = Math.ceil(heights.length / GROUND_APART) + 1;
  for (let layer = GROUND_LAYERS - 1; layer >= 0; layer -= 1) {
    for (let at = 0; at < places; at += 1) {
      const place = at + layer * 0.137;
      const x = Math.round((at + chance(place + 0.5) - 0.5) * GROUND_APART);
      const pile = (heights[Math.min(heights.length - 1, Math.max(0, x))] ?? 0) * 0.62;
      const up = layer * 2 + chance(place + 0.2) * 1.5;
      if (up <= pile) leaves.push({ x: x * BLOCK, up: up * BLOCK, place, landed: 1 });
    }
  }
  return leaves;
}

/** Leaves or petals that lie on cards and on the ground. */
export function leafMaterial(season: LeafSeason, theme: Theme): Material {
  const leafOf = createLeaves(season, theme);

  /** The picture of a leaf where it is now. One in the air tumbles. */
  function lookOf(heap: Heap, { x, up, place }: LyingLeaf) {
    const look = lying(place);
    const moved = litterOf(heap).get(place);
    if (!moved) return { x, up, air: 0, picture: leafOf(look) };
    const air = moved.resting ? 0 : Math.min(1, Math.max(0, -moved.y / 16));
    const open = look.open + (Math.abs(Math.cos(moved.turn)) - look.open) * air;
    const picture = leafOf({ ...look, angle: look.angle + moved.turn, open });
    return { x: x + moved.x, up: up - moved.y, air, picture };
  }

  return {
    glints: false,
    room: ROOM,
    landings: 3,
    play: (pile, touch) =>
      playWith(pile, pile.isGround ? leavesOnGround(pile.heap) : leavesOnEdge(pile.heap), touch),
    drawCap(canvas, heap, { ratio }) {
      const pen = canvas.getContext('2d');
      if (!pen) return;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.imageSmoothingEnabled = false;
      for (const leaf of leavesOnEdge(heap)) {
        const { x, up, air, picture } = lookOf(heap, leaf);
        const size = picture.width * 2;
        const drop = heap.drops[Math.floor(x / COLUMN)] ?? 0;
        pen.globalAlpha = leaf.landed;
        // Seen from the side, a lying leaf is lower than it is wide.
        const height = Math.round(size * (0.62 + 0.38 * air));
        pen.drawImage(picture, x - size / 2, ROOM + drop + 3 - up - height * 0.72, size, height);
      }
      pen.globalAlpha = 1;
    },
    drawGround(canvas, heap) {
      const pen = canvas.getContext('2d');
      if (!pen) return;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (const leaf of leavesOnGround(heap)) {
        const { x, up, picture } = lookOf(heap, leaf);
        const middle = picture.width / 2;
        pen.drawImage(
          picture,
          Math.round(x / BLOCK - middle),
          Math.round(canvas.height - up / BLOCK - 1 - middle),
        );
      }
    },
  };
}
