/** Hours, minutes and seconds in a time zone. */
export function timeIn(now: number, timeZone?: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
    timeZone,
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { hours: read('hour'), minutes: read('minute'), seconds: read('second') };
}

/** Counts on past 360 degrees all day long, so a hand never turns back at the top. */
export function handsOf({ hours, minutes, seconds }: ReturnType<typeof timeIn>) {
  const total = (hours * 60 + minutes) * 60 + seconds;
  return { hour: total / 120, minute: total / 10, second: total * 6 };
}

/** From the most usual place for a name to the least. */
const places = [
  { name: 'bottom', angle: 180 },
  { name: 'top', angle: 0 },
  { name: 'right', angle: 90 },
  { name: 'left', angle: 270 },
] as const;

/** Where the name of the city is not crossed by the hour or the minute hand. */
export function freePlace(hour: number, minute: number) {
  const room = (angle: number) =>
    Math.min(
      ...[hour, minute].map((hand) => {
        const apart = (((hand - angle) % 360) + 360) % 360;
        return Math.min(apart, 360 - apart);
      }),
    );
  // The first with enough room. Two hands can never block all four.
  return (places.find(({ angle }) => room(angle) >= 45) ?? places[0]).name;
}
