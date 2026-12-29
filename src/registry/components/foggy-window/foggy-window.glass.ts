interface Size {
  width: number;
  height: number;
}

export function newSheet({ width, height }: Size) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return { canvas, pen: canvas.getContext('2d') };
}

/** Draws a picture so that it covers everything, like `object-fit: cover`. */
export function cover(pen: CanvasRenderingContext2D, image: HTMLImageElement, size: Size) {
  const scale = Math.max(size.width / image.naturalWidth, size.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  pen.drawImage(image, (size.width - width) / 2, (size.height - height) / 2, width, height);
}

/** The picture as you see it through steam: blurred, pale, and full of tiny drops. */
export function paintFog(image: HTMLImageElement, size: Size, pixel: number): HTMLCanvasElement {
  const fog = newSheet({ width: size.width * pixel, height: size.height * pixel });
  if (!fog.pen) return fog.canvas;
  // Making it tiny and large again blurs it, and works in every browser.
  let sheet = newSheet({ width: size.width / 3, height: size.height / 3 });
  if (sheet.pen) {
    sheet.pen.imageSmoothingQuality = 'high';
    cover(sheet.pen, image, sheet.canvas);
  }
  for (const part of [8, 20, 34, 20, 8]) {
    const next = newSheet({ width: size.width / part, height: size.height / part });
    if (!next.pen) break;
    next.pen.imageSmoothingQuality = 'high';
    next.pen.drawImage(sheet.canvas, 0, 0, next.canvas.width, next.canvas.height);
    sheet = next;
  }
  const { pen, canvas } = fog;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(sheet.canvas, 0, 0, canvas.width, canvas.height);
  pen.fillStyle = 'rgb(226 234 242 / 0.42)';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.scale(pixel, pixel);
  const beads = Math.round((size.width * size.height) / 130);
  for (let bead = 0; bead < beads; bead += 1) {
    const x = Math.random() * size.width;
    const y = Math.random() * size.height;
    const radius = 0.4 + 1.5 * Math.random() ** 3;
    pen.fillStyle = 'rgb(40 60 80 / 0.16)';
    pen.beginPath();
    pen.arc(x, y + radius * 0.35, radius, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = 'rgb(255 255 255 / 0.4)';
    pen.beginPath();
    pen.arc(x, y, radius * 0.8, 0, Math.PI * 2);
    pen.fill();
  }
  return canvas;
}
