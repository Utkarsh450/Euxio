export interface PaintLoop {
  /** Paints again, until `paint` says it is done. Safe to call at any time. */
  wake: () => void;
  destroy: () => void;
}

/** After a pause, time goes on from where it stopped instead of leaping ahead. */
const LONGEST_STEP = 0.05;
/** The first frame after a rest. Were it 0, nothing would have moved yet, and `paint` would say it is done. */
const FIRST_STEP = 1 / 60;

/**
 * Calls `paint` once per frame, only while the element is on the screen.
 * `paint` gets the seconds since the last frame and returns whether there is more to do.
 * If it can take longer steps without harm, `longestStep` keeps it on time on slow machines.
 */
export function createPaintLoop(
  element: Element,
  paint: (seconds: number) => boolean,
  longestStep = LONGEST_STEP,
): PaintLoop {
  let frame = 0;
  let last: number | null = null;
  let visible = false;
  let wanted = true;

  function tick(now: number) {
    const seconds =
      last === null ? FIRST_STEP : Math.min(longestStep, Math.max(0, (now - last) / 1000));
    last = now;
    frame = 0;
    wanted = paint(seconds);
    if (wanted) start();
  }
  function start() {
    if (visible && frame === 0) frame = requestAnimationFrame(tick);
  }

  const sight = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (wanted) {
      last = null;
      start();
    }
  });
  sight.observe(element);

  return {
    wake() {
      wanted = true;
      if (frame === 0) last = null;
      start();
    },
    destroy() {
      cancelAnimationFrame(frame);
      visible = false;
      sight.disconnect();
    },
  };
}
