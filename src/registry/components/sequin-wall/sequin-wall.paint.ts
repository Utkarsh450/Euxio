import { rgbOf } from '@/registry/core/canvas';

/** How many steps there are from dark to bright. */
export const SHADES = 20;

/** Every sequin is a copy of one of these. */
export function paintShades(color: string, radius: number): HTMLCanvasElement[] {
  const rgb = rgbOf(color);
  const size = Math.ceil(radius * 2 + 2);
  return Array.from({ length: SHADES }, (_, shade) => {
    const light = shade / (SHADES - 1);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const pen = canvas.getContext('2d');
    if (!pen) return canvas;
    // Darker than the color below the middle, whiter above it.
    const tone = (more: number) => {
      const at = light + more;
      const mixed = rgb.map((part) =>
        at < 0.5 ? part * (0.66 + 0.68 * Math.max(0, at)) : part + (1 - part) * (at - 0.5) * 1.35,
      );
      return `rgb(${mixed.map((part) => Math.round(Math.min(1, part) * 255)).join(' ')})`;
    };
    const middle = size / 2;
    const face = pen.createLinearGradient(0, middle - radius, 0, middle + radius);
    face.addColorStop(0, tone(0.16));
    face.addColorStop(0.55, tone(0));
    face.addColorStop(1, tone(-0.16));
    pen.fillStyle = face;
    pen.beginPath();
    pen.arc(middle, middle, radius, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = tone(-0.3);
    pen.globalAlpha = 0.55;
    pen.lineWidth = Math.max(1, radius * 0.07);
    pen.stroke();
    return canvas;
  });
}

/** Says which places a text covers. It is as wide as fits, in the font of `host`. */
export function readText(text: string, host: HTMLElement, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen || !text.trim()) return () => false;
  const { fontFamily } = getComputedStyle(host);
  const fontOf = (size: number) => `800 ${size}px ${fontFamily}`;
  pen.font = fontOf(100);
  const size = Math.min(
    (width * 0.8 * 100) / Math.max(1, pen.measureText(text).width),
    height * 0.72,
  );
  pen.font = fontOf(size);
  pen.textAlign = 'center';
  pen.textBaseline = 'alphabetic';
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(text);
  pen.fillText(text, width / 2, height / 2 + (up - down) / 2);
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
  return (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < canvas.width &&
    y < canvas.height &&
    (data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] ?? 0) > 120;
}
