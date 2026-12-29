/** The value for a finger that moved up by `pixels` on a slider of this height. */
export const draggedTo = (start: number, pixels: number, height: number) =>
  start + (pixels / Math.max(1, height)) * 100;

export const clamp = (value: number) => Math.min(100, Math.max(0, value));
