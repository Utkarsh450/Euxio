/** Values as heights: 0 is the bottom and 1 is the highest value of all, with a little room above it. */
export function toHeights(series: readonly (readonly number[])[]): number[][] {
  const top = Math.max(0, ...series.flat()) * 1.12 || 1;
  return series.map((values) => values.map((value) => Math.max(0, value) / top));
}

/** Slopes that never overshoot, so the curve stays between its points. */
export function slopes(values: readonly number[]): number[] {
  const steps = values.slice(1).map((value, index) => value - (values[index] ?? 0));
  return values.map((_, index) => {
    const before = steps[index - 1];
    const after = steps[index];
    if (before === undefined) return after ?? 0;
    if (after === undefined) return before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
}

/** The height of the curve at `place`, from 0 at the start to 1 at the end. */
export function heightAt(values: readonly number[], place: number): number {
  const last = values.length - 1;
  if (last < 1) return values[0] ?? 0;
  const at = Math.min(1, Math.max(0, place)) * last;
  const index = Math.min(last - 1, Math.floor(at));
  const t = at - index;
  const slope = slopes(values);
  const [from = 0, to = 0] = [values[index], values[index + 1]];
  const [leave = 0, arrive = 0] = [slope[index], slope[index + 1]];
  return (
    (2 * t ** 3 - 3 * t ** 2 + 1) * from +
    (t ** 3 - 2 * t ** 2 + t) * leave +
    (3 * t ** 2 - 2 * t ** 3) * to +
    (t ** 3 - t ** 2) * arrive
  );
}

/** The curve as an SVG path, in a box of 100 by 100. */
export function linePath(values: readonly number[]): string {
  const last = values.length - 1;
  if (last < 1) {
    const y = round(100 - (values[0] ?? 0) * 100);
    return `M0,${y}L100,${y}`;
  }
  const slope = slopes(values);
  const point = (index: number, shift: number) => {
    const height = (values[index] ?? 0) + (shift * (slope[index] ?? 0)) / 3;
    return `${round(((index + shift / 3) / last) * 100)},${round(100 - height * 100)}`;
  };
  return values.reduce(
    (path, _, index) =>
      index === 0
        ? `M${point(0, 0)}`
        : `${path}C${point(index - 1, 1)} ${point(index, -1)} ${point(index, 0)}`,
    '',
  );
}

export const areaPath = (values: readonly number[]) => `${linePath(values)}L100,100L0,100Z`;

const round = (value: number) => Math.round(value * 100) / 100;

/** The same curve with another number of points, so any chart can change into any other. */
export function resample(values: readonly number[], count: number): number[] {
  if (values.length === count) return [...values];
  return Array.from({ length: count }, (_, index) =>
    heightAt(values, count > 1 ? index / (count - 1) : 0),
  );
}

export const mix = (from: readonly number[], to: readonly number[], amount: number) =>
  to.map((value, index) => (from[index] ?? 0) + (value - (from[index] ?? 0)) * amount);

/** About five names along the bottom, evenly spread. */
export function shownLabels(count: number, wanted = 5): number[] {
  if (count <= wanted) return Array.from({ length: count }, (_, index) => index);
  return Array.from({ length: wanted }, (_, index) =>
    Math.round((index / (wanted - 1)) * (count - 1)),
  );
}

export const formatNumber = (value: number) => Math.round(value).toLocaleString('en-US');
