import type { FlowLink, FlowState, FlowStep } from './rope-flow.types';

/** Below this width the board runs from top to bottom. */
const NARROW = 560;
export const isTall = (width: number) => width < NARROW;

export interface Room {
  width: number;
  height: number;
}

const within = (percent: number, size: number, whole: number) =>
  Math.max(size / 2, Math.min(whole - size / 2, (percent / 100) * whole));

/** The middle of a card in pixels, always wholly on the board. */
export function middleOf({ x, y }: Pick<FlowStep, 'x' | 'y'>, card: Room, board: Room) {
  const [across, down] = isTall(board.width) ? [y, x] : [x, y];
  return {
    x: within(across, card.width, board.width),
    y: within(down, card.height, board.height),
  };
}

const round = (part: number) => Math.round(Math.max(0, Math.min(1, part)) * 1000) / 10;

/** The way back: a place in pixels as percent, however the board runs. */
export function percentOf(place: { x: number; y: number }, board: Room) {
  const [across, down] = [round(place.x / board.width), round(place.y / board.height)];
  return isTall(board.width) ? { x: down, y: across } : { x: across, y: down };
}

export type RopeState = 'idle' | 'live' | 'done' | 'failed';

/** Light runs along a rope while the step at its end works. */
export function ropeState(from: FlowState | undefined, to: FlowState | undefined): RopeState {
  if (from !== 'done') return 'idle';
  if (to === 'running') return 'live';
  if (to === 'done') return 'done';
  return to === 'failed' ? 'failed' : 'idle';
}

export const words: Readonly<Record<FlowState, string>> = {
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  skipped: 'Skipped',
};

/** The steps after one, for people who can't see the ropes. */
export function nextText(id: string, links: readonly FlowLink[], steps: readonly FlowStep[]) {
  const names = links
    .filter(({ from }) => from === id)
    .flatMap(({ to }) => steps.find((step) => step.id === to)?.label ?? []);
  return names.length > 0 ? `Leads to ${names.join(' and ')}` : 'The last step';
}
