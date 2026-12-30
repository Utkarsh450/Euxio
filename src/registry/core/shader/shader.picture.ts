/**
 * Loads a picture for the graphics card, and calls `ready` when it can be drawn.
 * A picture of another site only works when that site allows it.
 */
export function createShaderPicture(gl: WebGL2RenderingContext, ready: () => void) {
  let image: HTMLImageElement | null = null;
  let source: string | undefined;
  let shape = 0;
  let texture: WebGLTexture | null = null;

  function upload() {
    if (!image || gl.isContextLost()) return;
    // The one before is never drawn again, and would stay on the graphics card.
    gl.deleteTexture(texture);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    shape = image.naturalWidth / image.naturalHeight;
  }

  return {
    /** Its width divided by its height. 0 until there is something to draw. */
    shape: () => shape,
    upload,
    load(next: string | undefined) {
      if (next === source) return;
      source = next;
      if (!next) return;
      const wanted = new Image();
      wanted.crossOrigin = 'anonymous';
      wanted.src = next;
      wanted.decode().then(
        () => {
          // Another picture may be wanted by now.
          if (source !== next) return;
          image = wanted;
          upload();
          ready();
        },
        // Without it the normal picture of the page stays visible.
        () => undefined,
      );
    },
    forget() {
      source = undefined;
    },
  };
}
