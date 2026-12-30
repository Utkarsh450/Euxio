type Watcher = (pointer: { x: number; y: number } | null) => void;

const watchers = new Set<Watcher>();
let last: { x: number; y: number } | null = null;
let frame = 0;

function tell() {
  frame = 0;
  for (const watcher of watchers) watcher(last);
}
function soon() {
  if (frame === 0) frame = requestAnimationFrame(tell);
}
function move(event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  last = { x: event.clientX, y: event.clientY };
  soon();
}
function gone() {
  last = null;
  soon();
}

/**
 * Follows the pointer on the whole page, once a frame, and says null when it leaves.
 * However many watch, the page has one listener. Returns how to stop.
 */
export function watchPointer(watcher: Watcher): () => void {
  if (watchers.size === 0) {
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', gone);
  }
  watchers.add(watcher);
  return () => {
    watchers.delete(watcher);
    if (watchers.size > 0) return;
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', gone);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
