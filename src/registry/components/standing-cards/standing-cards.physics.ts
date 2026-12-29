import { swing, type Swinging } from '@/registry/core/stage-loop';

export interface Standing extends Swinging {
  /** `at` is how far it has tipped, in degrees. */
  state: 'up' | 'falling' | 'rising';
  /** Seconds until a rising card starts. */
  wait: number;
}

const FLAT = 87.5;
/** Cards on top of each other lie a little less flat, as if they had a thickness. */
const THICK = 1.3;
const WEIGHT = 620;
const TURN = Math.PI / 180;

/** How far a card can tip until it touches the next one. `gap` is a part of the height. */
export function limitOf(next: number | undefined, below: number, gap: number): number {
  const most = FLAT - below * THICK;
  if (next === undefined) return most;
  const apart = Math.min(1, gap * Math.max(0, Math.cos(next * TURN)));
  return Math.min(most, next + Math.asin(apart) / TURN - 0.4);
}

export const makeRow = (count: number): Standing[] =>
  Array.from({ length: count }, () => ({ at: 0, speed: 0, state: 'up', wait: 0 }));

/** Tips one card. The others follow by themselves. */
export function pushCard(row: Standing[], index: number, speed: number) {
  const card = row[index];
  if (!card || card.state === 'falling' || speed <= 0) return;
  card.state = 'falling';
  card.speed = Math.max(card.speed, speed);
}

/** Moves every card on. Returns whether any of them still moves. */
export function stepRow(row: Standing[], gap: number, seconds: number): boolean {
  let moving = false;
  // From the last one, so each knows how far the next has gone.
  for (let index = row.length - 1; index >= 0; index -= 1) {
    const card = row[index];
    if (!card) continue;
    if (card.state === 'falling') {
      const next = row[index + 1];
      const before = card.at;
      card.speed += (WEIGHT * Math.sin(card.at * TURN) + 40) * seconds;
      card.at += card.speed * seconds;
      const limit = limitOf(next?.at, row.length - 1 - index, gap);
      if (card.at >= limit) {
        // It hands on most of its speed, and lies on the next one from now on.
        if (next && next.state !== 'falling') pushCard(row, index + 1, card.speed * 0.55 + 14);
        card.at = Math.max(limit, before - 60 * seconds);
        card.speed = Math.min(card.speed * 0.4, next ? Math.max(0, next.speed) : 0);
      }
      if (Math.abs(card.at - before) > 0.02) moving = true;
    } else if (card.state === 'rising') {
      moving = true;
      card.wait -= seconds;
      if (card.wait <= 0 && !swing(card, 0, seconds, { stiff: 90, calm: 13 })) card.state = 'up';
    }
  }
  return moving;
}

/** Stands them up again, the one on top first. */
export function raiseRow(row: Standing[]) {
  let turn = 0;
  for (const card of row) {
    if (card.state !== 'falling') continue;
    Object.assign(card, { state: 'rising', speed: 0, wait: turn * 0.085 });
    turn += 1;
  }
}
