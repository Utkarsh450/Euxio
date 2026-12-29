import type { ReadyPicture } from './requests.types';

/** A picture with much detail gets smaller until it fits. */
const LONGEST = [1440, 1080, 800];
const NARROWEST = 480;
/** What our server takes. */
const MOST_BYTES = 200_000;
const QUALITIES = [0.86, 0.72, 0.55, 0.4];

export class PictureError extends Error {}

const encode = async (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });

export const toDataUrl = async (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    const fail = () => reject(new PictureError('This file can’t be read.'));
    reader.addEventListener('load', () =>
      typeof reader.result === 'string' ? resolve(reader.result) : fail(),
    );
    reader.addEventListener('error', fail);
    reader.readAsDataURL(blob);
  });

/** Small enough on both sides, and never larger than it was. */
export function fit(width: number, height: number, longest = 1440) {
  const scale = Math.min(1, longest / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Draws a picture, or what a video shows right now, and packs it until our server takes it. */
export async function pack(
  source: CanvasImageSource,
  width: number,
  height: number,
): Promise<ReadyPicture> {
  if (width < NARROWEST)
    throw new PictureError(`Use one that is at least ${NARROWEST} pixels wide.`);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new PictureError('This browser can’t prepare the file.');
  for (const longest of LONGEST) {
    Object.assign(canvas, fit(width, height, longest));
    // JPEG has no see-through parts, so they would turn black.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    for (const quality of QUALITIES) {
      // oxlint-disable-next-line no-await-in-loop -- the next try depends on this one
      let blob = await encode(canvas, 'image/webp', quality);
      // Browsers that can't write WebP answer with a PNG.
      // oxlint-disable-next-line no-await-in-loop
      if (blob?.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg', quality);
      if (blob && blob.size <= MOST_BYTES) {
        // oxlint-disable-next-line no-await-in-loop -- leaves the loop
        const preview = await toDataUrl(blob);
        const type = blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
        return { type, data: preview.slice(preview.indexOf(',') + 1), preview };
      }
    }
  }
  throw new PictureError('This has too much detail. Try a smaller part of it.');
}

/**
 * Makes any picture small enough to send. Drawing it again also leaves out what cameras and phones
 * write into a file, such as the place.
 */
export async function preparePicture(file: File): Promise<ReadyPicture> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new PictureError('This file isn’t a picture we can read. Use PNG, JPEG or WebP.');
  });
  try {
    return await pack(picture, picture.width, picture.height);
  } finally {
    picture.close();
  }
}
