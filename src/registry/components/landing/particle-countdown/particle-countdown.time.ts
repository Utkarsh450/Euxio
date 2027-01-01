export interface TimePart {
  unit: 'Days' | 'Hours' | 'Minutes' | 'Seconds';
  digits: string;
}

const two = (value: number) => String(value).padStart(2, '0');

/** What is left, cut into parts. Without days, the hours go on beyond 24. */
export function partsLeft(milliseconds: number, days: boolean): TimePart[] {
  const all = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(all / 3600);
  return [
    ...(days ? [{ unit: 'Days', digits: two(Math.floor(hours / 24)) } as const] : []),
    { unit: 'Hours', digits: two(days ? hours % 24 : hours) },
    { unit: 'Minutes', digits: two(Math.floor(all / 60) % 60) },
    { unit: 'Seconds', digits: two(all % 60) },
  ];
}

const say = ([count, unit]: readonly [number, string]) =>
  `${count} ${unit}${count === 1 ? '' : 's'}`;

/** In words, without the seconds: nobody wants to hear those. */
export function leftInWords(milliseconds: number): string {
  const minutes = Math.ceil(Math.max(0, milliseconds) / 60_000);
  const [days, hours, rest] = [
    Math.floor(minutes / 1440),
    Math.floor(minutes / 60) % 24,
    minutes % 60,
  ];
  const parts = (
    [
      [days, 'day'],
      [hours, 'hour'],
      [rest, 'minute'],
    ] as const
  ).filter(([count]) => count > 0);
  return parts.length === 0 ? 'now' : `${parts.map(say).join(', ')} left`;
}
