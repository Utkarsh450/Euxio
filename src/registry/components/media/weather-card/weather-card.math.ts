/** The temperature at an hour, also between two readings. */
export function temperatureAt(readings: readonly number[], hour: number): number {
  if (readings.length < 2) return readings[0] ?? 0;
  const place = (Math.min(23, Math.max(0, hour)) / 23) * (readings.length - 1);
  const index = Math.min(readings.length - 2, Math.floor(place));
  const [from, to] = [readings[index] ?? readings[0] ?? 0, readings[index + 1] ?? readings[0] ?? 0];
  // The neighbours bend the line, so it has no corners. At the ends it simply goes on.
  const before = readings[index - 1] ?? 2 * from - to;
  const after = readings[index + 2] ?? 2 * to - from;
  const part = place - index;
  const bend = 2 * before - 5 * from + 4 * to - after;
  const twist = 3 * (from - to) + after - before;
  return from + (part * (to - before + part * (bend + part * twist))) / 2;
}

/** Every hour of the day, so all days have equally many points and can turn into each other. */
export const hourly = (readings: readonly number[]) =>
  Array.from({ length: 24 }, (_, hour) => temperatureAt(readings, hour));

/** How high a temperature sits, in percent from the top. */
export function heightOf(value: number, low: number, high: number): number {
  return high > low ? 88 - ((value - low) / (high - low)) * 76 : 50;
}

/** A soft line through all points, in a box of 100 by 100. */
export function curveOf(heights: readonly number[]): string {
  const x = (index: number) => (index / Math.max(1, heights.length - 1)) * 100;
  return heights
    .map((y, index) => {
      if (index === 0) return `M0.00,${y.toFixed(2)}`;
      const before = heights[index - 1] ?? y;
      const middle = ((x(index - 1) + x(index)) / 2).toFixed(2);
      return `C${middle},${before.toFixed(2)} ${middle},${y.toFixed(2)} ${x(index).toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

export const clockOf = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
