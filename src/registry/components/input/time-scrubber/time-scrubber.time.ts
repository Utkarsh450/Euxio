import type { ClockFormat } from './time-scrubber.types';

export interface TimeRange {
  min: number;
  max: number;
  step: number;
}

export const PIXELS_PER_MINUTE = 1.8;
/** Seconds of the current speed that a throw keeps going for. */
const COAST = 0.35;

/** The nearest time people can choose. */
export function snapTime(minutes: number, { min, max, step }: TimeRange): number {
  const steps = Math.round((minutes - min) / step);
  const last = Math.floor((max - min) / step);
  return min + Math.min(last, Math.max(0, steps)) * step;
}

/** Where a thrown ruler stops. Speed is in pixels per second. */
export function landing(x: number, speed: number, range: TimeRange): number {
  return snapTime(-(x + speed * COAST) / PIXELS_PER_MINUTE, range);
}

/** Follows the finger, and pulls back softly past the first and last time. */
export function rulerOffset(x: number, { min, max }: TimeRange): number {
  const start = -min * PIXELS_PER_MINUTE;
  const end = -max * PIXELS_PER_MINUTE;
  if (x > start) return start + (x - start) * 0.25;
  if (x < end) return end + (x - end) * 0.25;
  return x;
}

export function formatTime(minutes: number, format: ClockFormat) {
  const hours = Math.floor(minutes / 60) % 24;
  const rest = String(Math.floor(minutes % 60)).padStart(2, '0');
  if (format === '24h') return { clock: `${String(hours).padStart(2, '0')}:${rest}`, period: '' };
  return { clock: `${hours % 12 || 12}:${rest}`, period: hours < 12 ? 'AM' : 'PM' };
}

export function hourLabel(hour: number, format: ClockFormat): string {
  const { clock, period } = formatTime(hour * 60, format);
  return format === '24h' ? clock : `${clock.split(':')[0]} ${period}`;
}

/** One SVG path with a line every five minutes of this hour. */
export function hourTicks(hour: number, { min, max }: TimeRange): string {
  return Array.from({ length: 12 }, (_, index) => index * 5)
    .filter((minute) => hour * 60 + minute >= min && hour * 60 + minute <= max)
    .map((minute) => {
      const height = minute === 0 ? 24 : minute % 30 === 0 ? 18 : minute % 15 === 0 ? 14 : 9;
      return `M${minute * PIXELS_PER_MINUTE + 1} 0v${height}`;
    })
    .join('');
}
