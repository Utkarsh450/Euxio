import type { CreateMenuAlign } from './create-menu.types';

interface Size {
  width: number;
  height: number;
}

/** How much of the menu to hide on each side, so only a button-sized piece is left. */
export function hiddenEdges(button: Size, menu: Size, align: CreateMenuAlign) {
  const extra = Math.max(0, menu.width - button.width);
  const left = { start: 0, center: extra / 2, end: extra }[align];
  return { left, right: extra - left, bottom: Math.max(0, menu.height - button.height) };
}
