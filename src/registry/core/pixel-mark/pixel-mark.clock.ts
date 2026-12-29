/** Milliseconds for one step. Slow enough to see each pixel come on. */
const STEP = 85;
const listeners = new Set<(step: number) => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let step = 0;

/** One clock for all marks on a page, so they beat together and cost little. It stops when nobody listens. */
export function onStep(listener: (step: number) => void): () => void {
  listeners.add(listener);
  timer ??= setInterval(() => {
    if (document.hidden) return;
    step += 1;
    for (const one of listeners) one(step);
  }, STEP);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearInterval(timer);
    timer = undefined;
  };
}
