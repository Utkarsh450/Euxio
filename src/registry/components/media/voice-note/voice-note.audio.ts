export const BAR_COUNT = 28;

/** 65.4 -> "1:05" */
export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Turns raw samples into a loudness from 0 to 1 that suits quiet speech too. */
export function loudness(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  const sum = samples.reduce((total, sample) => total + sample * sample, 0);
  return Math.min(1, Math.sqrt(sum / samples.length) * 4) ** 0.7;
}

/** Squeezes a whole recording into a fixed number of bars, keeping the peaks. */
export function summarizeLevels(levels: readonly number[], count = BAR_COUNT): number[] {
  return Array.from({ length: count }, (_, bar) => {
    const start = Math.floor((bar * levels.length) / count);
    const end = Math.max(start + 1, Math.floor(((bar + 1) * levels.length) / count));
    return Math.max(0, ...levels.slice(start, end));
  });
}
