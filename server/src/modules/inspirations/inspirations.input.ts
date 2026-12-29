import { z } from 'zod';

/** Characters that break a line or turn the direction of the text around them. */
const HIDDEN = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u;

export const lineOf = (least: number, most: number) =>
  z
    .string()
    .trim()
    .min(least)
    .max(most)
    .refine((text) => !HIDDEN.test(text), 'Use plain text on one line');

/** The address as we keep it, or null when it is not a public website. */
export function cleanUrl(text: string): string | null {
  if (!URL.canParse(text)) return null;
  const url = new URL(text);
  const isPublic =
    /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/.test(url.hostname) &&
    !/\.(local|localhost|internal|test|example|invalid)$/.test(url.hostname);
  if (url.protocol !== 'https:' || !isPublic || url.username || url.password || url.port)
    return null;
  url.hash = '';
  return url.href.replace(/\/$/, '');
}

export const publicUrl = z
  .string()
  .trim()
  .max(500)
  .transform((text, context) => {
    const url = cleanUrl(text);
    if (url !== null && url.length <= 500) return url;
    context.addIssue({ code: 'custom', message: 'Use a public address that starts with https://' });
    return z.NEVER;
  });

export const PICTURE_BYTES = 200_000;
const types = ['image/webp', 'image/jpeg'] as const;
export type PictureType = (typeof types)[number];

/** Looks at the first bytes: what a file says about itself can't be trusted. */
export function isPicture(bytes: Buffer, type: PictureType): boolean {
  if (bytes.length < 100 || bytes.length > PICTURE_BYTES) return false;
  return type === 'image/webp'
    ? bytes.toString('latin1', 0, 4) === 'RIFF' &&
        bytes.toString('latin1', 8, 12) === 'WEBP' &&
        bytes.readUInt32LE(4) + 8 <= bytes.length + 1
    : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export const pictureSchema = z
  .object({ type: z.enum(types), data: z.base64().max(Math.ceil(PICTURE_BYTES / 3) * 4) })
  .transform(({ type, data }, context) => {
    const bytes = Buffer.from(data, 'base64');
    if (isPicture(bytes, type)) return { type, bytes };
    context.addIssue({ code: 'custom', message: 'Not a WebP or JPEG picture under 200 KB' });
    return z.NEVER;
  });

export const VIDEO_BYTES = 8_000_000;
const videoTypes = ['video/mp4', 'video/webm'] as const;
export type VideoType = (typeof videoTypes)[number];
const WEBM = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);

export function isVideo(bytes: Buffer, type: VideoType): boolean {
  if (bytes.length < 100 || bytes.length > VIDEO_BYTES) return false;
  return type === 'video/mp4'
    ? bytes.toString('latin1', 4, 8) === 'ftyp'
    : bytes.subarray(0, 4).equals(WEBM);
}

export const videoSchema = z
  .object({
    type: z.enum(videoTypes),
    // One plain loop over the text. The usual check for base64 is too much work for a long one.
    data: z
      .string()
      .max(Math.ceil(VIDEO_BYTES / 3) * 4)
      .regex(/^[A-Za-z0-9+/]+={0,2}$/),
  })
  .transform(({ type, data }, context) => {
    const bytes = Buffer.from(data, 'base64');
    if (isVideo(bytes, type)) return { type, bytes };
    context.addIssue({ code: 'custom', message: 'Not an MP4 or WebM video under 8 MB' });
    return z.NEVER;
  });
