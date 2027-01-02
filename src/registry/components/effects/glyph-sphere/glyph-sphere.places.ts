export interface Dot {
  x: number;
  y: number;
}

/** Evenly all over a ball, like the seeds of a sunflower. Three numbers for each. */
export function ballOf(count: number): Float32Array<ArrayBuffer> {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const places = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const wide = Math.sqrt(1 - y * y);
    places.set([Math.cos(i * golden) * wide, y, Math.sin(i * golden) * wide], i * 3);
  }
  return places;
}

/** Every different character once, without the blanks. */
export const lettersOf = (glyphs: string, most = 64): string[] => {
  const letters = [...new Set(glyphs.replaceAll(/\s/g, ''))].slice(0, most);
  return letters.length > 0 ? letters : ['•'];
};

/**
 * Shares the spots of a word among all characters. With more characters than spots some spots get
 * two, and with fewer the gaps are spread evenly.
 */
export function shareOut(spots: readonly Dot[], count: number): Float32Array<ArrayBuffer> {
  const places = new Float32Array(count * 2);
  if (spots.length === 0) return places;
  // A step without a common divisor visits every spot, and neighbors on the ball fly apart.
  const far = (a: number, b: number): number => (b === 0 ? a : far(b, a % b));
  let step = Math.max(1, Math.floor(spots.length * 0.618));
  while (far(step, spots.length) !== 1) step += 1;
  for (let i = 0; i < count; i += 1) {
    const share =
      count < spots.length ? Math.floor((i * spots.length) / count) : (i * step) % spots.length;
    const spot = spots[share] ?? { x: 0, y: 0 };
    places.set([spot.x, spot.y], i * 2);
  }
  return places;
}

/** Writes the word, and returns where its ink is: from -1 to 1 across, in steps of `step`. */
export function spotsOf(word: string, font: string, wide: number, step: number): Dot[] {
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen) return [];
  pen.font = `800 100px ${font}`;
  const size = Math.min(190, (100 * wide) / Math.max(1, pen.measureText(word).width));
  const high = Math.ceil(size * 1.3);
  canvas.width = Math.ceil(wide);
  canvas.height = high;
  pen.font = `800 ${size}px ${font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(word, wide / 2, high / 2);
  const { data } = pen.getImageData(0, 0, canvas.width, high);
  const spots: Dot[] = [];
  for (let y = step / 2; y < high; y += step)
    for (let x = step / 2; x < canvas.width; x += step) {
      const ink = data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] ?? 0;
      if (ink > 128) spots.push({ x: x - wide / 2, y: high / 2 - y });
    }
  return spots;
}
