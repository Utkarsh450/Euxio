/** Red, green and blue, each from 0 to 255. */
export type Color = readonly [red: number, green: number, blue: number];
export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

/** Screens are not linear, eyes are. */
function linear(channel: number): number {
  const part = channel / 255;
  return part <= 0.040_45 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
}
const round = (value: number, digits = 0) => Number(value.toFixed(digits));

export const hexOf = (color: Color) =>
  `#${color.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

/** The hue in degrees. Gray has none, so it is 0. */
function hueOf([red, green, blue]: Color): number {
  const high = Math.max(red, green, blue);
  const range = high - Math.min(red, green, blue);
  if (range === 0) return 0;
  if (high === red) return (((green - blue) / range + 6) % 6) * 60;
  if (high === green) return ((blue - red) / range + 2) * 60;
  return ((red - green) / range + 4) * 60;
}

function hslOf(color: Color): string {
  const high = Math.max(...color) / 255;
  const low = Math.min(...color) / 255;
  const light = (high + low) / 2;
  const strength = high === low ? 0 : (high - low) / (1 - Math.abs(2 * light - 1));
  return `hsl(${round(hueOf(color))} ${round(strength * 100)}% ${round(light * 100)}%)`;
}

/** The formula of Björn Ottosson, as in CSS Color 4. */
function oklchOf(color: Color): string {
  const [red, green, blue] = [linear(color[0]), linear(color[1]), linear(color[2])];
  const l = Math.cbrt(0.412_221_470_8 * red + 0.536_332_536_3 * green + 0.051_445_994 * blue);
  const m = Math.cbrt(0.211_903_498_2 * red + 0.680_699_545_1 * green + 0.107_396_956_6 * blue);
  const s = Math.cbrt(0.088_302_461_9 * red + 0.281_718_837_6 * green + 0.629_978_700_5 * blue);
  const light = 0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s;
  const a = 1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s;
  const b = 0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s;
  const strength = Math.hypot(a, b);
  const hue = strength < 0.002 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${round(light * 100, 1)}% ${round(strength, 3)} ${round(hue, 1)})`;
}

/** The color as CSS. */
export function formatColor(color: Color, format: ColorFormat): string {
  if (format === 'hex') return hexOf(color);
  if (format === 'hsl') return hslOf(color);
  if (format === 'oklch') return oklchOf(color);
  return `rgb(${color.map((channel) => Math.round(channel)).join(' ')})`;
}

const lightOf = (color: Color) =>
  0.2126 * linear(color[0]) + 0.7152 * linear(color[1]) + 0.0722 * linear(color[2]);

/** How well one color reads on the other, from 1 to 21. */
export function contrastOf(one: Color, other: Color): number {
  const [low = 0, high = 0] = [lightOf(one), lightOf(other)].toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

/** What you see when a color with this much `alpha` lies over another one. */
export function layOver(top: Color, alpha: number, below: Color): Color {
  const mix = (at: 0 | 1 | 2) => top[at] * alpha + below[at] * (1 - alpha);
  return [mix(0), mix(1), mix(2)];
}
