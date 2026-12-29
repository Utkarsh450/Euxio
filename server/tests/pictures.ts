/** The smallest file that passes for a WebP picture of this many bytes. */
export function webp(size = 200): Buffer {
  const bytes = Buffer.alloc(size);
  bytes.write('RIFF', 0, 'latin1');
  bytes.writeUInt32LE(size - 8, 4);
  bytes.write('WEBPVP8 ', 8, 'latin1');
  return bytes;
}

/** The smallest file that passes for an MP4 video of this many bytes. */
export function mp4(size = 300): Buffer {
  const bytes = Buffer.alloc(size);
  bytes.writeUInt32BE(20, 0);
  bytes.write('ftypisom', 4, 'latin1');
  // Something to tell the parts of it apart.
  bytes.write('the end', size - 7, 'latin1');
  return bytes;
}
