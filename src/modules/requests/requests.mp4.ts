/** Boxes that hold others. Everything we look for is somewhere inside these. */
const HOLDERS = new Set(['moov', 'trak']);
/** Where phones and programs note the place, the device and the person. No player needs them. */
const NOTES = new Set(['udta', 'meta', 'uuid']);

/**
 * Empties the notes in an MP4 or MOV file, in place. They keep their size, because a video finds its
 * pictures by counting bytes from the start of the file.
 */
export function clearNotes(bytes: Uint8Array, start = 0, end = bytes.length): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = start;
  while (at + 8 <= end) {
    const short = view.getUint32(at);
    const isLong = short === 1 && at + 16 <= end;
    const head = isLong ? 16 : 8;
    // 0 means up to the end.
    const size = isLong ? Number(view.getBigUint64(at + 8)) : short || end - at;
    if (size < head || at + size > end) return;
    const name = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
    if (HOLDERS.has(name)) clearNotes(bytes, at + head, at + size);
    if (NOTES.has(name)) {
      bytes.set([0x66, 0x72, 0x65, 0x65], at + 4); // "free", which players skip
      bytes.fill(0, at + head, at + size);
    }
    at += size;
  }
}
