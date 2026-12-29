import { expect, it } from 'vitest';
import { clearNotes } from './requests.mp4';
import { isVideoFile } from './requests.video';

const box = (name: string, content: Uint8Array): Uint8Array => {
  const bytes = new Uint8Array(8 + content.length);
  new DataView(bytes.buffer).setUint32(0, bytes.length);
  bytes.set(new TextEncoder().encode(name), 4);
  bytes.set(content, 8);
  return bytes;
};
const join = (...parts: Uint8Array[]) => Uint8Array.from(parts.flatMap((part) => [...part]));
const text = (words: string) => new TextEncoder().encode(words);
const read = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);

it('empties the notes of a video, wherever they are, and moves nothing', () => {
  const file = join(
    box('ftyp', text('isom')),
    box('moov', join(box('udta', text('Berlin')), box('trak', box('meta', text('Phone'))))),
    box('mdat', text('udta pictures')),
  );
  const { length } = file;
  clearNotes(file);
  expect(file).toHaveLength(length);
  expect(read(file)).not.toMatch(/Berlin|Phone/);
  expect(read(file)).toContain('udta pictures');
  expect(read(file)).toContain('free');
});

it('leaves a file alone that is no video, or ends too early', () => {
  for (const file of [
    text('hello'),
    text('\0\0\0\u0001nope'),
    box('moov', text('x')).subarray(0, 8),
  ]) {
    const before = [...file];
    clearNotes(file);
    expect([...file]).toEqual(before);
  }
});

it('knows a video by its type or its name', () => {
  expect(isVideoFile(new File([], 'a', { type: 'video/webm' }))).toBe(true);
  expect(isVideoFile(new File([], 'Screen Recording.MOV'))).toBe(true);
  expect(isVideoFile(new File([], 'a.png', { type: 'image/png' }))).toBe(false);
});
