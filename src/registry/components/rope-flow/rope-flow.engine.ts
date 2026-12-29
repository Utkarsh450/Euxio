import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { isTall, middleOf, ropeState, type RopeState } from './rope-flow.board';
import { brushRope, hangRope, spotOn, swingRope, type Rope, type Spot } from './rope-flow.rope';
import type { FlowLink, FlowStep } from './rope-flow.types';

export interface FlowSettings {
  steps: readonly FlowStep[];
  links: readonly FlowLink[];
  slack: number;
  color: string;
}

/** Seconds for the light from one end to the other. */
const TRIP = 1.1;
const FAILED = '#e5484d';

function trace(pen: CanvasRenderingContext2D, rope: Rope, from: number, to: number) {
  const parts = Math.max(2, Math.ceil((to - from) * 40));
  pen.beginPath();
  for (let index = 0; index <= parts; index += 1) {
    const { x, y } = spotOn(rope, from + ((to - from) * index) / parts);
    pen.lineTo(x, y);
  }
  pen.stroke();
}

export function createRopeFlow({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<FlowSettings>) {
  let settings = first;
  const root = host.parentElement;
  if (!root) return null;
  const ropes = new Map<string, Rope>();
  /** How far each rope has taken its color, from 0 to 1. */
  const filled = new Map<string, number>();
  let beat = 0;
  let color = first.color;
  let last: Spot | null = null;

  const cardOf = (id: string) => root.querySelector<HTMLElement>(`[data-step="${CSS.escape(id)}"]`);

  /** Puts every card in its place, and tells where its ropes are tied. */
  function layOut(board: { width: number; height: number }) {
    const ends = new Map<string, { into: Spot; out: Spot }>();
    for (const step of settings.steps) {
      const card = cardOf(step.id);
      if (!card) continue;
      const size = { width: card.offsetWidth, height: card.offsetHeight };
      const { x, y } = middleOf(step, size, board);
      card.style.transform = `translate(${x - size.width / 2}px, ${y - size.height / 2}px)`;
      card.style.visibility = 'visible';
      const [side, end] = isTall(board.width)
        ? [
            { x, y: y - size.height / 2 },
            { x, y: y + size.height / 2 },
          ]
        : [
            { x: x - size.width / 2, y },
            { x: x + size.width / 2, y },
          ];
      ends.set(step.id, { into: side, out: end });
    }
    return ends;
  }

  function paintRope(rope: Rope, state: RopeState, fill: number, ink: string) {
    if (!stage) return;
    const { pen } = stage;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.lineWidth = 2.25;
    pen.strokeStyle = ink;
    pen.globalAlpha = 0.32;
    trace(pen, rope, 0, 1);
    if (fill > 0.01) {
      pen.globalAlpha = 1;
      pen.strokeStyle = state === 'failed' ? FAILED : color;
      trace(pen, rope, 0, fill);
    }
    if (state !== 'live') return;
    // A short light with a long tail.
    const at = still ? 0.5 : (beat % TRIP) / TRIP;
    pen.strokeStyle = color;
    for (let piece = 0; piece < 6; piece += 1) {
      const head = at * 1.35 - piece * 0.055;
      if (head <= 0 || head - 0.055 >= 1) continue;
      pen.globalAlpha = 1 - piece / 6;
      pen.lineWidth = 3.4 - piece * 0.4;
      trace(pen, rope, Math.max(0, head - 0.055), Math.min(1, head));
    }
  }

  const stage = createCanvasStage(host, canvas, {
    // New ropes for a new size, so none is thrown across the board.
    resized: () => ropes.clear(),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      const ends = layOut(size);
      beat += seconds;
      pen.clearRect(0, 0, size.width, size.height);
      let moving = false;
      for (const { from, to } of settings.links) {
        const start = ends.get(from)?.out;
        const end = ends.get(to)?.into;
        if (!start || !end) continue;
        const key = `${from} ${to}`;
        const isNew = !ropes.has(key);
        const rope = ropes.get(key) ?? hangRope(start, end);
        ropes.set(key, rope);
        // A new rope has hung there for a while already.
        const rounds = isNew || still ? 90 : 1;
        for (let round = 0; round < rounds; round += 1) {
          const swings = swingRope(rope, start, end, settings.slack, rounds > 1 ? 1 / 30 : seconds);
          if (rounds === 1 && swings) moving = true;
        }
        const state = ropeState(
          settings.steps.find(({ id }) => id === from)?.state,
          settings.steps.find(({ id }) => id === to)?.state,
        );
        const goal = state === 'done' || state === 'failed' ? 1 : 0;
        const before = filled.get(key) ?? goal;
        const fill = still || goal === 0 ? goal : Math.min(1, before + seconds * 2.4);
        filled.set(key, fill);
        if (fill !== goal || state === 'live') moving = true;
        paintRope(rope, state, fill, stage.ink());
      }
      pen.globalAlpha = 1;
      return moving && !still;
    },
  });
  if (!stage) return null;
  const { signal } = stage;
  root.addEventListener(
    'pointermove',
    (event) => {
      const hand = stage.placeOf(event);
      if (last && !still && event.pointerType !== 'touch') {
        const by = { x: hand.x - last.x, y: hand.y - last.y };
        for (const rope of ropes.values()) if (brushRope(rope, hand, by)) stage.wake();
      }
      last = hand;
    },
    { signal },
  );
  root.addEventListener(
    'pointerleave',
    () => {
      last = null;
    },
    { signal },
  );
  // The words on a card can change its size.
  const cards = new ResizeObserver(() => stage.wake());
  const watch = () => {
    cards.disconnect();
    for (const step of settings.steps) {
      const card = cardOf(step.id);
      if (card) cards.observe(card);
    }
  };
  watch();

  return {
    change(next: FlowSettings) {
      const isOther = next.steps.length !== settings.steps.length;
      settings = next;
      color = next.color;
      const names = new Set(next.links.map(({ from, to }) => `${from} ${to}`));
      for (const key of ropes.keys()) if (!names.has(key)) ropes.delete(key);
      if (isOther) watch();
      stage.wake();
    },
    destroy() {
      cards.disconnect();
      stage.destroy();
    },
  };
}
