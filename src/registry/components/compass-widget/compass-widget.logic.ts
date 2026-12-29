const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export const inCircle = (degrees: number) => ((degrees % 360) + 360) % 360;

export const nameOf = (heading: number) => names[Math.round(inCircle(heading) / 45) % 8] ?? 'N';

/** The same direction as `goal`, but as near to `now` as possible. So 350 to 10 is a small turn. */
export const nearest = (now: number, goal: number) =>
  now + ((((goal - now) % 360) + 540) % 360) - 180;
