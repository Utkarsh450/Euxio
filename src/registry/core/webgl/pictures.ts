export interface Pictures {
  bind: () => void;
  destroy: () => void;
}

/** All pictures in one stack of equal sheets, each cut to fill its sheet. `onLoad` says which one is there. */
export function createPictures(
  gl: WebGL2RenderingContext,
  sources: readonly string[],
  size: { width: number; height: number },
  onLoad: (index: number) => void,
): Pictures {
  const texture = gl.createTexture();
  const images: HTMLImageElement[] = [];
  const { width, height } = size;
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const pen = sheet.getContext('2d');
  const kind = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(kind, texture);
  const levels = Math.floor(Math.log2(Math.max(width, height))) + 1;
  gl.texStorage3D(kind, levels, gl.RGBA8, width, height, Math.max(1, sources.length));
  gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(kind, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  if (sharp) gl.texParameteri(kind, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  let isGone = false;
  for (const [index, source] of sources.entries()) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.addEventListener('load', () => {
      if (isGone || !pen) return;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const [wide, high] = [image.naturalWidth * scale, image.naturalHeight * scale];
      pen.clearRect(0, 0, width, height);
      pen.drawImage(image, (width - wide) / 2, (height - high) / 2, wide, high);
      gl.bindTexture(kind, texture);
      gl.texSubImage3D(kind, 0, 0, 0, index, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(kind);
      onLoad(index);
    });
    image.src = source;
    images.push(image);
  }
  return {
    bind: () => gl.bindTexture(kind, texture),
    destroy() {
      isGone = true;
      for (const image of images) image.src = '';
      gl.deleteTexture(texture);
    },
  };
}
