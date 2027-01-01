import type { Device } from './devices.types';

const units = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
] as const;

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const day = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' });

export function deviceName({ browser, system }: Device): string {
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system ?? 'Unknown device';
}

/** The server notes a visit every few minutes, so a shorter time would claim too much. */
export function activity({ current, lastSeenAt, createdAt }: Device, now: number): string {
  const passed = now - Date.parse(lastSeenAt);
  const [unit, length] = units.find((entry) => passed >= entry[1]) ?? units[2];
  const seen =
    current || passed < 10 * 60_000
      ? 'Active now'
      : `Active ${ago.format(-Math.floor(passed / length), unit)}`;
  return `${seen} · Logged in ${day.format(new Date(createdAt))}`;
}
