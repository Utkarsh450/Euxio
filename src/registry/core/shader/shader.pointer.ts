import { createTaps } from './shader.taps';

/** How far the pointer moves between two marks of its trail, as a part of the height. */
const TRAIL_STEP = 0.07;
const FASTEST = 2.5;
const near = (value: number, goal: number, seconds: number, rate: number) =>
  value + (goal - value) * (1 - Math.exp(-seconds * rate));
const within = (value: number) => Math.max(-FASTEST, Math.min(FASTEST, value));

/**
 * Follows the pointer over `host`: where it is, how fast it goes, taps, and how long it is held.
 * Places have 0,0 in the middle, and the height of `host` is 1.
 */
export function createShaderPointer(host: HTMLElement, wake: () => void, signal: AbortSignal) {
  const taps = createTaps();
  const now = { x: 0, y: 0, presence: 0, press: 0, rush: 0, dragX: 0, dragY: 0 };
  const goal = { x: 0, y: 0, over: false, held: false };
  const mark = { x: 0, y: 0 };
  let trail = false;

  const place = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    goal.x = (event.clientX - box.left - box.width / 2) / (box.height || 1);
    goal.y = (box.top + box.height / 2 - event.clientY) / (box.height || 1);
    if (now.presence < 0.01) {
      now.x = goal.x;
      now.y = goal.y;
    }
    if (!goal.over) Object.assign(mark, { x: goal.x, y: goal.y });
    goal.over = true;
    wake();
  };
  const leave = () => {
    goal.over = false;
    goal.held = false;
    wake();
  };
  const listen = (
    type: 'pointermove' | 'pointerdown' | 'pointerup',
    act: (event: PointerEvent) => void,
  ) => host.addEventListener(type, act, { signal });

  listen('pointermove', (event) => {
    place(event);
    const moved = Math.hypot(goal.x - mark.x, goal.y - mark.y);
    if (!trail || moved < TRAIL_STEP) return;
    taps.add(goal.x, goal.y, Math.min(0.45, moved * 2));
    Object.assign(mark, { x: goal.x, y: goal.y });
  });
  listen('pointerdown', (event) => {
    if (event.button !== 0) return;
    place(event);
    goal.held = true;
    taps.add(goal.x, goal.y, 1);
  });
  listen('pointerup', (event) => {
    goal.held = false;
    // A finger that lifts is gone. A mouse is still there.
    if (event.pointerType !== 'mouse') goal.over = false;
    wake();
  });
  host.addEventListener('pointerleave', leave, { signal });
  host.addEventListener('pointercancel', leave, { signal });

  return {
    now,
    taps: taps.list,
    setTrail(on: boolean) {
      trail = on;
    },
    /** Returns whether anything is still changing. */
    step(seconds: number): boolean {
      const { x, y } = now;
      now.x = near(x, goal.x, seconds, 9);
      now.y = near(y, goal.y, seconds, 9);
      if (seconds > 0) {
        now.dragX = near(now.dragX, within((now.x - x) / seconds), seconds, 8);
        now.dragY = near(now.dragY, within((now.y - y) / seconds), seconds, 8);
      }
      now.presence = near(now.presence, Number(goal.over), seconds, 4);
      now.press = near(now.press, Number(goal.held), seconds, goal.held ? 3 : 5);
      now.rush += now.press * seconds;
      const tapped = taps.age(seconds);
      const drifting = Math.abs(now.dragX) + Math.abs(now.dragY) > 0.004;
      return tapped || goal.over || now.presence > 0.002 || now.press > 0.002 || drifting;
    },
  };
}
