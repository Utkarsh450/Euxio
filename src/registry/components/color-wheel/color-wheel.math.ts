/** Hue in degrees. Saturation and brightness go from 0 to 1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** "#abc", "abc" or "#AABBCC" becomes "#AABBCC". Anything else is null. */
export function parseHex(text: string): string | null {
  const digits = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(text.trim())?.[1];
  if (!digits) return null;
  const long = digits.length === 3 ? digits.replaceAll(/./g, '$&$&') : digits;
  return `#${long.toUpperCase()}`;
}

function channelsOf(hex: string): [red: number, green: number, blue: number] {
  const number = Number.parseInt((parseHex(hex) ?? '#000000').slice(1), 16);
  return [
    Math.floor(number / 65_536) / 255,
    (Math.floor(number / 256) % 256) / 255,
    (number % 256) / 255,
  ];
}

export function toHsv(hex: string): Hsv {
  const [red, green, blue] = channelsOf(hex);
  const high = Math.max(red, green, blue);
  const range = high - Math.min(red, green, blue);
  if (range === 0) return { h: 0, s: 0, v: high };
  let sector = 4 + (red - green) / range;
  if (high === red) sector = ((green - blue) / range + 6) % 6;
  else if (high === green) sector = 2 + (blue - red) / range;
  return { h: sector * 60, s: range / high, v: high };
}

export function toHex({ h, s, v }: Hsv): string {
  const channel = (offset: number) => {
    const place = (offset + h / 60) % 6;
    const part = v - v * s * Math.max(0, Math.min(place, 4 - place, 1));
    return Math.round(part * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
}

/** Where a color sits on the wheel. The middle is 0, 0 and the edge is 1 away. Red is at the top. */
export function pointOf({ h, s }: Hsv) {
  const angle = (h * Math.PI) / 180;
  return { x: Math.sin(angle) * s, y: -Math.cos(angle) * s };
}

/** The color at a point. Outside the wheel it is the nearest one on the edge. */
export function colorAt(x: number, y: number): Pick<Hsv, 'h' | 's'> {
  const degrees = (Math.atan2(x, -y) * 180) / Math.PI;
  return { h: (degrees + 360) % 360, s: clamp(Math.hypot(x, y)) };
}

/** From a light tint to a deep shade of the same hue. */
export function shadesOf({ h, s }: Hsv): string[] {
  const steps = [
    [0.16, 1],
    [0.36, 0.98],
    [0.62, 0.94],
    [0.9, 0.86],
    [1, 0.66],
    [1, 0.44],
    [1, 0.26],
  ] as const;
  return steps.map(([saturation, v]) => toHex({ h, s: saturation * s, v }));
}

/** Screens are not linear, eyes are. */
const linear = (part: number) =>
  part <= 0.040_45 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;

/** Black or white, whichever is easier to read on the color. */
export function inkOn(hex: string): '#000000' | '#FFFFFF' {
  const [red, green, blue] = channelsOf(hex);
  const light = 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
  return light > 0.179 ? '#000000' : '#FFFFFF';
}
