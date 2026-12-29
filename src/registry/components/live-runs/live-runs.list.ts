import type { LiveRun } from './live-runs.types';

export type RunFilter = 'all' | 'mine' | 'waiting';

const isWaiting = ({ activity }: LiveRun) => activity === 'waiting';
export const isOver = ({ activity }: LiveRun) => activity === 'done' || activity === 'failed';

export const filters: readonly {
  value: RunFilter;
  label: string;
  fits: (run: LiveRun) => boolean;
}[] = [
  { value: 'all', label: 'All', fits: () => true },
  { value: 'mine', label: 'Mine', fits: ({ isMine }) => isMine === true },
  { value: 'waiting', label: 'Needs you', fits: isWaiting },
];

/** "2 running, 1 needs you". */
export function summaryOf(runs: readonly LiveRun[]): string {
  const waiting = runs.filter(isWaiting).length;
  const running = runs.filter((run) => !isOver(run) && !isWaiting(run)).length;
  const parts = [
    running > 0 && `${running} running`,
    waiting > 0 && `${waiting} ${waiting === 1 ? 'needs' : 'need'} you`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Nothing is running';
}

/** Rows of pixels in the pulse. */
export const ROWS = 4;
/** How many pixels of a column are on. Even silence keeps one, so the line never breaks. */
export const heightOf = (value: number) =>
  Math.max(1, Math.min(ROWS, Math.ceil((Number.isFinite(value) ? value : 0) * ROWS)));

/** Always as many columns, so a young run doesn't look wider than an old one. */
export function columnsOf(pulse: readonly number[], count: number): readonly (number | null)[] {
  const last = pulse.slice(-count);
  return [...Array.from({ length: count - last.length }, () => null), ...last];
}

/** Nothing has happened for a while, although it should. */
export const isStuck = (run: LiveRun) =>
  !isOver(run) &&
  run.activity !== 'waiting' &&
  run.activity !== 'queued' &&
  run.pulse.length >= 6 &&
  run.pulse.slice(-6).every((value) => value <= 0.05);

const two = (part: number) => String(part).padStart(2, '0');
export function clockText(seconds: number): string {
  const all = Math.max(0, Math.floor(seconds));
  const [hours, minutes] = [Math.floor(all / 3600), Math.floor(all / 60) % 60];
  return hours > 0 ? `${hours}:${two(minutes)}:${two(all % 60)}` : `${minutes}:${two(all % 60)}`;
}
