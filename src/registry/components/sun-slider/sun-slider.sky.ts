export const DAY = 1440;

type Color = readonly [red: number, green: number, blue: number];
/** The sky at the top, above the hills, and how bright the land is, for each height of the sun. */
const skies: readonly { height: number; top: Color; low: Color; land: number }[] = [
  { height: -0.6, top: [8, 12, 34], low: [24, 32, 68], land: 0.16 },
  { height: -0.22, top: [22, 28, 74], low: [92, 66, 120], land: 0.24 },
  { height: 0, top: [58, 74, 150], low: [250, 146, 92], land: 0.46 },
  { height: 0.22, top: [84, 140, 214], low: [255, 212, 160], land: 0.78 },
  { height: 0.6, top: [54, 134, 226], low: [186, 224, 250], land: 1 },
  { height: 1, top: [40, 122, 220], low: [170, 216, 250], land: 1 },
];
const mix = (from: number, to: number, part: number) => from + (to - from) * part;
const mixColor = (from: Color, to: Color, part: number): Color => [
  mix(from[0], to[0], part),
  mix(from[1], to[1], part),
  mix(from[2], to[2], part),
];
const css = (color: Color) => `rgb(${color.map(Math.round).join(' ')})`;

/** How high the sun is: 1 at noon, 0 at the horizon, and below 0 at night. */
export function sunHeight(minutes: number, sunrise: number, sunset: number): number {
  const day = sunset - sunrise;
  if (minutes >= sunrise && minutes <= sunset) {
    return Math.sin(((minutes - sunrise) / day) * Math.PI);
  }
  const since = (minutes - sunset + DAY) % DAY;
  return -Math.sin((since / (DAY - day)) * Math.PI);
}

export function skyAt(height: number) {
  const next = skies.find((sky) => sky.height >= height) ?? skies.at(-1);
  const before = skies.findLast((sky) => sky.height < height) ?? skies[0];
  if (!next || !before) throw new Error('No sky');
  const gap = next.height - before.height;
  const part = gap > 0 ? Math.min(1, (height - before.height) / gap) : 0;
  const land = mix(before.land, next.land, part);
  /** The land takes some color from the light above it. */
  const lit = (color: Color) =>
    css(mixColor([0, 0, 0], mixColor(color, mixColor(before.low, next.low, part), 0.18), land));
  return {
    top: css(mixColor(before.top, next.top, part)),
    low: css(mixColor(before.low, next.low, part)),
    far: lit([126, 158, 150]),
    middle: lit([88, 138, 104]),
    front: lit([56, 104, 72]),
    /** From 0 to 1. Stars come before it is quite dark. */
    dark: Math.max(0, Math.min(1, -height / 0.3)),
    /** How warm the sun is: orange when it is low. */
    warm: Math.max(0, 1 - Math.max(0, height) / 0.45),
  };
}

export const timeText = (minutes: number) => {
  const whole = Math.round(minutes) % DAY;
  const hour = Math.floor(whole / 60);
  return `${hour % 12 || 12}:${String(whole % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};
