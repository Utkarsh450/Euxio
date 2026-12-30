/** Such as `8s` or `1m 04s`. */
export function spent(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  return minutes === 0 ? `${whole}s` : `${minutes}m ${String(whole % 60).padStart(2, '0')}s`;
}

const say = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;

/** The same in words, for screen readers. */
export function spentInWords(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const [minutes, rest] = [Math.floor(whole / 60), whole % 60];
  return [minutes > 0 && say(minutes, 'minute'), (rest > 0 || minutes === 0) && say(rest, 'second')]
    .filter(Boolean)
    .join(' ');
}
