import { clearNotes } from './requests.mp4';
import { pack, PictureError, toDataUrl } from './requests.picture';
import type { ReadyPicture } from './requests.types';

/** What our server takes. */
const MOST_BYTES = 8_000_000;
const MOST_SECONDS = 30;
/** Screen recordings often end a little late. */
const GRACE = 0.5;
const PATIENCE = 10_000;
/** The very first moment is often still empty. */
const FIRST_LOOK = 0.5;

const unreadable = () =>
  new PictureError('This browser can’t play the video. Use MP4 with H.264, or WebM.');

/** By its name too, because some systems don't know the type of a recording. */
export const isVideoFile = ({ type, name }: File) =>
  type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(name);

/** Does something, and waits until the video says it is done. */
const until = async (video: HTMLVideoElement, event: string, start: () => void) =>
  new Promise<void>((resolve, reject) => {
    const signal = AbortSignal.timeout(PATIENCE);
    video.addEventListener(event, () => resolve(), { once: true, signal });
    video.addEventListener('error', () => reject(unreadable()), { once: true, signal });
    signal.addEventListener('abort', () => reject(unreadable()), { once: true });
    start();
  });

/** Browsers write recordings without their length. Going far past the end makes them look for it. */
async function lengthOf(video: HTMLVideoElement): Promise<number> {
  if (video.duration === Infinity) {
    await until(video, 'durationchange', () => {
      video.currentTime = Number.MAX_SAFE_INTEGER;
    });
  }
  return video.duration;
}

/** Checks a video, leaves out what a phone noted in it, and takes a picture from its start. */
export async function prepareVideo(file: File): Promise<ReadyPicture> {
  if (file.size > MOST_BYTES) {
    const size = (file.size / 1_000_000).toFixed(1);
    throw new PictureError(`This video has ${size} MB. Use one with up to 8 MB.`);
  }
  const type = /webm/i.test(file.type || file.name) ? 'video/webm' : 'video/mp4';
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (type === 'video/mp4') clearNotes(bytes);
  const clean = new Blob([bytes], { type });

  const url = URL.createObjectURL(clean);
  const video = document.createElement('video');
  Object.assign(video, { muted: true, playsInline: true, preload: 'auto' });
  try {
    await until(video, 'loadeddata', () => {
      video.src = url;
      video.load();
    });
    const seconds = await lengthOf(video);
    if (!(seconds <= MOST_SECONDS + GRACE)) {
      throw new PictureError(`Use a video of up to ${MOST_SECONDS} seconds.`);
    }
    await until(video, 'seeked', () => {
      video.currentTime = Math.min(FIRST_LOOK, seconds / 2);
    });
    const picture = await pack(video, video.videoWidth, video.videoHeight);
    const preview = await toDataUrl(clean);
    const data = preview.slice(preview.indexOf(',') + 1);
    return { ...picture, video: { type, data, preview } };
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}
