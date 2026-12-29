import type { Subtask } from './agent-task.types';

export const ROW = 32;
const FIRST = 9;
const STEP = 10;
/** More branches than this would run into the text. */
const MOST_LANES = 2;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** From 0 to 100. Only says 100 when everything is done. */
export function percentOf(subtasks: readonly Subtask[]): number {
  if (subtasks.length === 0) return 0;
  const parts = subtasks.map(({ status, progress = 0 }) =>
    status === 'done' ? 1 : status === 'queued' ? 0 : clamp(progress),
  );
  const percent = (parts.reduce((sum, part) => sum + part, 0) / subtasks.length) * 100;
  return subtasks.every(({ status }) => status === 'done')
    ? 100
    : Math.min(99, Math.round(percent));
}

/** Where the dot of each row is. Every subtask that was tried again moves the next ones over. */
export function lanesOf(subtasks: readonly Subtask[]): number[] {
  let lane = 0;
  return subtasks.map(({ retry }) => {
    const own = lane;
    if (retry) lane = Math.min(MOST_LANES, lane + 1);
    return own;
  });
}

export const laneX = (lane: number) => FIRST + lane * STEP;
const middle = (row: number) => row * ROW + ROW / 2;

/** The line from one dot to the next, with a gap around both. */
export function linkPath(row: number, from: number, to: number): string {
  const [x, y] = [laneX(from), middle(row) + 6];
  const [endX, endY] = [laneX(to), middle(row + 1) - 6];
  if (from === to) return `M${x} ${y}V${endY}`;
  const bend = (y + endY) / 2;
  return `M${x} ${y}C${x} ${bend} ${endX} ${bend} ${endX} ${endY}`;
}

/** One calm sentence for screen readers. It changes with the subtask, not with every line. */
export function announce(subtasks: readonly Subtask[]): string {
  const failed = subtasks.find(({ status }) => status === 'failed');
  if (failed) return `Failed: ${failed.label}`;
  const running = subtasks.find(({ status }) => status === 'running');
  if (running) return `Working on: ${running.label}`;
  const done = subtasks.length > 0 && subtasks.every(({ status }) => status === 'done');
  return done ? 'All done' : '';
}
