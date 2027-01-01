const units = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** 1380000000 as "1.38" and "GB". */
export function sizeOf(bytes: number) {
  const step = Math.min(units.length - 1, Math.floor(Math.log10(Math.max(1, bytes)) / 3));
  const value = bytes / 1000 ** step;
  return { value: value.toFixed(step > 0 && value < 10 ? 2 : 0), unit: units[step] ?? 'B' };
}

export function leftText(bytes: number, speed: number): string {
  if (speed <= 0) return 'Paused';
  const seconds = Math.ceil(bytes / speed);
  return seconds < 60 ? `${seconds} s left` : `${Math.ceil(seconds / 60)} min left`;
}
