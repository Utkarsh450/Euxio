const MEGABYTE = 1_000_000;

/** What is wrong with a file, in words, or null. */
export function problemOf(file: Pick<File, 'type' | 'size'>, maxSize: number): string | null {
  if (!file.type.startsWith('image/')) return 'That is not a picture. Choose a JPG, PNG or WebP.';
  if (file.size <= maxSize) return null;
  const limit = Math.round((maxSize / MEGABYTE) * 10) / 10;
  return `That picture is too large. It can have up to ${limit} MB.`;
}

/** The part of a picture that fills a box of another shape, from its middle. */
export function cover(width: number, height: number, boxWidth: number, boxHeight: number) {
  const scale = Math.max(boxWidth / width, boxHeight / height);
  const [w, h] = [boxWidth / scale, boxHeight / scale];
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}
