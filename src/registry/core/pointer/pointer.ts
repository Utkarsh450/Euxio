/** Keeps a drag going when the pointer leaves the element. */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // The pointer is already gone.
  }
}

/** How far something moves when it is pulled `distance` past its end. It gives way less and less. */
export function rubberBand(distance: number, limit: number): number {
  return Math.sign(distance) * limit * (1 - Math.exp(-Math.abs(distance) / (limit * 2)));
}

/** How large an element is shown. A pointer moves in screen pixels, a scaled element in its own. */
export function scaleOf(element: HTMLElement): number {
  return element.getBoundingClientRect().width / element.offsetWidth || 1;
}
