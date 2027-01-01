import { createPaintLoop } from '@/registry/core/canvas';
import { playSound } from '@/registry/core/sound';
import { blast, movePit, pourBalls, type Ball, type Grip } from './letter-pit.physics';

export interface PitSettings {
  gravity: number;
  bounce: number;
}

/** The pit rests when no letter moved further than this many pixels in a third of a second. */
const MOVED = 2;
const WINDOW = 1 / 3;
/** In seconds. The physics cuts it into small steps, so letters fall as fast on a slow machine. */
const LONGEST_STEP = 0.4;

/** Lets the tiles inside `host` fall, and the pointer throw them. */
export function createPit(host: HTMLElement, first: PitSettings, still: boolean) {
  const tiles = [...host.querySelectorAll<HTMLElement>('[data-tile]')];
  let settings = first;
  let balls: Ball[] = [];
  let grip: (Grip & { id: number }) | null = null;
  let watched = 0;
  let before: { x: number; y: number; angle: number }[] = [];
  let laid = '';
  const pit = () => ({ ...settings, width: host.clientWidth, height: host.clientHeight });

  function place() {
    for (const [at, tile] of tiles.entries()) {
      const ball = balls[at];
      if (!ball) continue;
      const x = (ball.x - ball.radius).toFixed(2);
      const y = (ball.y - ball.radius).toFixed(2);
      tile.style.transform = `translate(${x}px, ${y}px) rotate(${ball.angle.toFixed(3)}rad)`;
      tile.style.visibility = 'visible';
    }
  }

  function remember() {
    watched = 0;
    before = balls.map(({ x, y, angle }) => ({ x, y, angle }));
  }

  function paint(seconds: number): boolean {
    // For people who prefer less motion they were laid down once, and stay there.
    if (still || balls.length === 0) return false;
    movePit(balls, pit(), seconds, grip);
    place();
    watched += seconds;
    if (watched < WINDOW) return true;
    const moved = balls.some((ball, at) => {
      const was = before[at] ?? ball;
      const turned = Math.abs(ball.angle - was.angle) * ball.radius;
      return Math.hypot(ball.x - was.x, ball.y - was.y) > MOVED || turned > MOVED;
    });
    remember();
    if (moved || grip) return true;
    for (const ball of balls) Object.assign(ball, { speedX: 0, speedY: 0, spin: 0 });
    return false;
  }
  const loop = createPaintLoop(host, paint, LONGEST_STEP);
  const wake = () => {
    remember();
    loop.wake();
  };

  const sizes = new ResizeObserver(() => {
    const radii = tiles.map((tile) => tile.offsetWidth / 2);
    if (host.clientWidth === 0 || radii.some((radius) => radius === 0)) return;
    // Nothing falls again when the browser only reports the same size.
    const size = [host.clientWidth, host.clientHeight, ...radii].join();
    if (size === laid) return;
    laid = size;
    if (balls.length === 0) balls = pourBalls(radii, host.clientWidth, Math.random);
    for (const [at, ball] of balls.entries()) ball.radius = radii[at] ?? ball.radius;
    if (still) {
      // The letters are already on the floor for people who prefer less motion.
      for (let time = 0; time < 5; time += 1 / 60) movePit(balls, pit(), 1 / 60, null);
      place();
    } else wake();
  });
  sizes.observe(host);

  const events = new AbortController();
  const { signal } = events;
  const placeIn = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    const scale = host.offsetWidth / (box.width || 1);
    return { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
  };
  const letGo = (event: PointerEvent) => {
    if (event.pointerId !== grip?.id) return;
    grip = null;
    playSound('drop');
    wake();
  };
  if (!still) {
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || grip) return;
        const { x, y } = placeIn(event);
        const tile = event.target instanceof Element ? event.target.closest('[data-tile]') : null;
        const ball = balls[tiles.findIndex((own) => own === tile)];
        if (ball) {
          grip = { ball, x, y, id: event.pointerId };
          host.setPointerCapture(event.pointerId);
          playSound('tick');
        } else {
          blast(balls, x, y, host.clientWidth * 0.7);
          playSound('pop');
        }
        wake();
      },
      { signal },
    );
    host.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerId === grip?.id) Object.assign(grip, placeIn(event));
      },
      { signal, passive: true },
    );
    host.addEventListener('pointerup', letGo, { signal });
    host.addEventListener('pointercancel', letGo, { signal });
    host.addEventListener('lostpointercapture', letGo, { signal });
  }

  return {
    change(next: PitSettings) {
      settings = next;
      if (!still) wake();
    },
    shake() {
      if (still) return;
      for (const ball of balls) {
        ball.speedX += (Math.random() - 0.5) * 1400;
        ball.speedY -= 700 + Math.random() * 700;
        ball.spin += (Math.random() - 0.5) * 24;
      }
      playSound('whoosh');
      wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
