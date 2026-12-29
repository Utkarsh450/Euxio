import type { SankeyFlow, SankeyTarget } from './sankey-chart.types';

export interface Bar {
  id: string;
  label: string;
  value: number;
  /** Percent of the height of the chart. */
  top: number;
  height: number;
}

export interface Stream {
  id: string;
  from: string;
  to: string;
  value: number;
  path: string;
}

const sum = (flows: readonly SankeyFlow[]) => flows.reduce((total, { value }) => total + value, 0);

/** One side of the chart: bars below each other, in the middle of the height. */
function barsOf(
  nodes: readonly SankeyTarget[],
  valueOf: (id: string) => number,
  scale: number,
  gap: number,
): Bar[] {
  const values = nodes.map(({ id }) => valueOf(id));
  const used = values.reduce((total, value) => total + value * scale, 0) + gap * (nodes.length - 1);
  let top = (100 - used) / 2;
  return nodes.map(({ id, label }, index) => {
    const value = values[index] ?? 0;
    const bar = { id, label, value, top, height: value * scale };
    top += bar.height + gap;
    return bar;
  });
}

const at = (number: number) => number.toFixed(2);

/** A band from the left edge to the right one, in a box of 100 by 100. */
export function bandOf(left: number, right: number, thickness: number): string {
  return `M0,${at(left)} C50,${at(left)} 50,${at(right)} 100,${at(right)} L100,${at(right + thickness)} C50,${at(right + thickness)} 50,${at(left + thickness)} 0,${at(left + thickness)} Z`;
}

const known = (nodes: readonly SankeyTarget[], id: string) => nodes.some((node) => node.id === id);

/** Places every bar and stream. A stream is as thick as its share, on both ends. */
export function layoutOf(
  sources: readonly SankeyTarget[],
  targets: readonly SankeyTarget[],
  all: readonly SankeyFlow[],
  gap = 4,
) {
  const flows = all.filter(
    ({ from, to, value }) => value > 0 && known(sources, from) && known(targets, to),
  );
  const total = sum(flows);
  const rows = Math.max(sources.length, targets.length);
  const scale = total > 0 ? (100 - gap * (rows - 1)) / total : 0;
  const left = barsOf(sources, (id) => sum(flows.filter(({ from }) => from === id)), scale, gap);
  const right = barsOf(targets, (id) => sum(flows.filter(({ to }) => to === id)), scale, gap);

  const nextLeft = new Map(left.map(({ id, top }) => [id, top]));
  const nextRight = new Map(right.map(({ id, top }) => [id, top]));
  const streams: Stream[] = [];
  // In the order of both sides, so streams cross as little as possible.
  for (const source of sources) {
    for (const target of targets) {
      const value = sum(flows.filter(({ from, to }) => from === source.id && to === target.id));
      if (value === 0) continue;
      const start = nextLeft.get(source.id) ?? 0;
      const end = nextRight.get(target.id) ?? 0;
      const thickness = value * scale;
      nextLeft.set(source.id, start + thickness);
      nextRight.set(target.id, end + thickness);
      streams.push({
        id: `${source.id}>${target.id}`,
        from: source.id,
        to: target.id,
        value,
        path: bandOf(start, end, thickness),
      });
    }
  }
  return { total, left, right, streams };
}

/** What the pointer or the focus is on. */
export type Active = { from?: string; to?: string } | null;

export const isLit = (active: Active, { from, to }: Pick<Stream, 'from' | 'to'>) =>
  !active ||
  ((active.from === undefined || active.from === from) &&
    (active.to === undefined || active.to === to));

/** A bar is lit when a lit stream touches it. */
export const isBarLit = (
  active: Active,
  streams: readonly Stream[],
  side: 'from' | 'to',
  id: string,
) => !active || streams.some((stream) => stream[side] === id && isLit(active, stream));
