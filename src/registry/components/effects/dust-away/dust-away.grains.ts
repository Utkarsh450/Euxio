import type { Grain } from './dust-away.motion';

/** More would not look better, only run slower. */
const MOST = 7500;

interface Layer {
  left: number;
  top: number;
  right: number;
  bottom: number;
  colorAt: (x: number, y: number) => string | null;
}

const isSeen = (color: string) => color !== 'transparent' && !/[,/]\s*0\)$/.test(color);

/** Reads the colors of a picture. Null when it belongs to another website and may not be read. */
function pictureColors(image: HTMLImageElement, box: DOMRect) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(box.width / 2));
  canvas.height = Math.max(1, Math.round(box.height / 2));
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen || !image.complete) return null;
  try {
    // Filled like `object-fit: cover`, which most pictures use.
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const [wide, high] = [image.naturalWidth * scale, image.naturalHeight * scale];
    pen.drawImage(image, (canvas.width - wide) / 2, (canvas.height - high) / 2, wide, high);
    const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
    return (x: number, y: number) => {
      const at =
        (Math.min(canvas.height - 1, Math.floor(y / 2)) * canvas.width +
          Math.min(canvas.width - 1, Math.floor(x / 2))) *
        4;
      return `rgb(${data[at]} ${data[at + 1]} ${data[at + 2]})`;
    };
  } catch {
    return null;
  }
}

/** What lies where, from the back to the front: surfaces, pictures, drawings and words. */
function layersOf(root: HTMLElement, origin: DOMRect): Layer[] {
  const layers: Layer[] = [];
  const add = (box: DOMRect, colorAt: Layer['colorAt']) => {
    if (box.width === 0 || box.height === 0) return;
    layers.push({
      left: box.left - origin.left,
      top: box.top - origin.top,
      right: box.right - origin.left,
      bottom: box.bottom - origin.top,
      colorAt,
    });
  };
  for (const element of root.querySelectorAll('*')) {
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
    const box = element.getBoundingClientRect();
    if (isSeen(style.backgroundColor)) add(box, () => style.backgroundColor);
    if (element instanceof HTMLImageElement) {
      const read = pictureColors(element, box);
      if (read) add(box, (x, y) => read(x + origin.left - box.left, y + origin.top - box.top));
    } else if (element instanceof SVGSVGElement) {
      // Lines cover only a part of their box.
      add(box, (x, y) => ((Math.round(x) + Math.round(y)) % 3 === 0 ? style.color : null));
    }
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const line of range.getClientRects()) {
        const trim = line.height * 0.22;
        const words = new DOMRect(line.x, line.y + trim, line.width, line.height - trim * 2);
        add(words, (x, y) =>
          (Math.round(x) * 7 + Math.round(y) * 3) % 5 < 3 ? style.color : null,
        );
      }
    }
  }
  return layers;
}

/** Grains in the colors of the thing, each where that color is. */
export function grainsOf(root: HTMLElement, size: number): Grain[] {
  const origin = root.getBoundingClientRect();
  const layers = layersOf(root, origin).toReversed();
  const step = Math.max(size * 1.12, Math.sqrt((origin.width * origin.height) / MOST));
  const grains: Grain[] = [];
  for (let y = step / 2; y < origin.height; y += step) {
    for (let x = step / 2; x < origin.width; x += step) {
      let color: string | null = null;
      for (const layer of layers) {
        if (x < layer.left || x > layer.right || y < layer.top || y > layer.bottom) continue;
        color = layer.colorAt(x, y);
        if (color) break;
      }
      if (color) grains.push({ x, y, color, chance: Math.random(), other: Math.random() });
    }
  }
  return grains;
}
