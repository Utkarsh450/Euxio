import { isLit, type Active, type Stream } from './sankey-chart.layout';
import type { SankeyTarget } from './sankey-chart.types';

interface Chart {
  sources: readonly SankeyTarget[];
  targets: readonly SankeyTarget[];
  streams: readonly Stream[];
  total: number;
}

export const shareOf = (value: number, total: number) =>
  `${total > 0 ? Math.round((value / total) * 100) : 0}%`;

/** The headline: the total, one side, or one stream. */
export function describe(label: string, chart: Chart, active: Active) {
  if (!active) return { title: label, value: chart.total };
  const from = chart.sources.find(({ id }) => id === active.from)?.label;
  const to = chart.targets.find(({ id }) => id === active.to)?.label;
  const value = chart.streams
    .filter((stream) => isLit(active, stream))
    .reduce((sum, stream) => sum + stream.value, 0);
  return { title: [from, to].filter(Boolean).join(' to ') || label, value };
}
