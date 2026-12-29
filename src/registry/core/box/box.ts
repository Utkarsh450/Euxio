import { scaleOf } from '@/registry/core/pointer';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where something is inside `root`, in the pixels of `root`, also when that is shown scaled. */
export function boxIn(root: HTMLElement, rect: DOMRectReadOnly): Box {
  const scale = scaleOf(root);
  const { left, top } = root.getBoundingClientRect();
  return {
    x: (rect.left - left) / scale,
    y: (rect.top - top) / scale,
    width: rect.width / scale,
    height: rect.height / scale,
  };
}
