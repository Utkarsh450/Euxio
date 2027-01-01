import type { ToastMessage } from './toast.types';

/** Older toasts wait unseen until there is room. */
export const VISIBLE_TOASTS = 3;
const DEFAULT_HEIGHT = 68;
const DEFAULT_DURATION = 5000;

/** Milliseconds on screen, or null to stay until closed. */
export function toastDuration({ tone, action, duration }: ToastMessage): number | null {
  // Browsers run an endless timer straight away, so treat Infinity as no timer.
  if (duration !== undefined) return Number.isFinite(duration) ? duration : null;
  return action || tone === 'error' || tone === 'loading' ? null : DEFAULT_DURATION;
}

interface LayoutOptions {
  /** Newest first. */
  heights: ReadonlyArray<number | undefined>;
  expanded: boolean;
  peek: number;
  gap: number;
}

/** Where each toast sits, measured up from the bottom of the stack. */
export function stackLayout({ heights, expanded, peek, gap }: LayoutOptions) {
  const known = heights.map((height) => height ?? DEFAULT_HEIGHT);
  const front = known[0] ?? 0;
  let below = 0;
  const places = known.map((height, depth) => {
    const visible = depth < VISIBLE_TOASTS;
    const step = Math.min(depth, VISIBLE_TOASTS - 1);
    const place = expanded
      ? { y: -below, scale: 1, height, visible }
      : { y: -step * peek, scale: 1 - step * 0.05, height: front, visible };
    if (visible) below += height + gap;
    return place;
  });
  return { places, height: expanded ? Math.max(0, below - gap) : front };
}
