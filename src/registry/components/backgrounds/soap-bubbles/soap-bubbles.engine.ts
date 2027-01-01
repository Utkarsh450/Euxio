import { createCanvasStage, type EngineParts, type Spot } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { filmOf, shineOf } from './soap-bubbles.film';
import {
  blowAlong,
  drift,
  isAway,
  keepApart,
  LARGEST,
  newBubble,
  someRadius,
  type Bubble,
} from './soap-bubbles.motion';

export interface BubbleSettings {
  colors: readonly string[];
  count: number;
  size: number;
  speed: number;
  onPop?: (() => void) | undefined;
}

interface Splash extends Spot {
  radius: number;
  age: number;
  turn: number;
}

/** Seconds a popped bubble can be seen. */
const SPLASH = 0.45;
const DROPS = 12;
const MOST = 80;

export function createSoapBubbles({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<BubbleSettings>) {
  let settings = first;
  let film = filmOf(settings.colors);
  const shine = shineOf();
  let bubbles: Bubble[] = [];
  let splashes: Splash[] = [];
  let hand: Spot | null = null;
  /** The bubble that is being blown, and the pointer that does it. */
  let blown: { bubble: Bubble; id: number } | null = null;

  function fill(width: number, height: number) {
    if (bubbles.length > 0) return;
    bubbles = Array.from({ length: settings.count }, () =>
      newBubble(
        Math.random() * width,
        Math.random() * height,
        someRadius(Math.random),
        Math.random() * 9,
      ),
    );
  }

  function drawBubble(pen: CanvasRenderingContext2D, bubble: Bubble) {
    const radius = bubble.radius * settings.size;
    pen.save();
    pen.translate(bubble.x, bubble.y);
    const out = bubble.wobble + Math.sin(bubble.age * 2.1 + bubble.radius) * 0.018;
    pen.scale(1 + out, 1 - out);
    pen.save();
    pen.rotate(bubble.turn);
    pen.drawImage(film, -radius, -radius, radius * 2, radius * 2);
    pen.restore();
    pen.drawImage(shine, -radius, -radius, radius * 2, radius * 2);
    pen.restore();
  }

  function drawSplash(pen: CanvasRenderingContext2D, { x, y, radius, age, turn }: Splash) {
    const gone = age / SPLASH;
    const far = radius * (1 + 0.55 * (1 - (1 - gone) ** 3));
    for (let drop = 0; drop < DROPS; drop += 1) {
      const way = turn + (drop / DROPS) * Math.PI * 2;
      pen.fillStyle = settings.colors[drop % settings.colors.length] ?? '#fff';
      pen.globalAlpha = 1 - gone;
      pen.beginPath();
      pen.arc(
        x + Math.cos(way) * far,
        y + Math.sin(way) * far + gone * gone * 26,
        Math.max(0.1, (1.4 + radius * 0.045) * (1 - gone * 0.6)),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    pen.globalAlpha = 1;
  }

  const stage = createCanvasStage(host, canvas, {
    resized: () => stage && fill(stage.size.width, stage.size.height),
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      for (const bubble of bubbles)
        if (bubble !== blown?.bubble) drift(bubble, settings.speed, seconds);
      if (blown && hand) {
        const { bubble } = blown;
        const follow = 1 - Math.exp(-seconds * 12);
        bubble.age += seconds;
        bubble.radius = Math.min(LARGEST, bubble.radius + seconds * 46);
        bubble.x += (hand.x - bubble.x) * follow;
        bubble.y += (hand.y - bubble.y) * follow;
      }
      keepApart(bubbles, seconds);
      bubbles = bubbles.filter((bubble) => bubble === blown?.bubble || !isAway(bubble, size));
      if (seconds > 0 && settings.speed > 0) {
        while (bubbles.length < settings.count) {
          const radius = someRadius(Math.random);
          const deep = radius * settings.size * (1.3 + Math.random() * 3);
          bubbles.push(newBubble(Math.random() * size.width, size.height + deep, radius));
        }
      }
      for (const splash of splashes) splash.age += seconds;
      splashes = splashes.filter(({ age }) => age < SPLASH);

      pen.clearRect(0, 0, size.width, size.height);
      for (const bubble of bubbles) drawBubble(pen, bubble);
      for (const splash of splashes) drawSplash(pen, splash);
      const moving = bubbles.some(
        ({ speedX, speedY, wobble, wobbleSpeed }) =>
          Math.hypot(speedX, speedY) > 0.5 || Math.abs(wobble) + Math.abs(wobbleSpeed) > 0.01,
      );
      return !still && (settings.speed > 0 || moving || splashes.length > 0 || blown !== null);
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  /** The one on top is the last one. */
  const bubbleAt = ({ x, y }: Spot) =>
    bubbles.findLast(
      (bubble) => Math.hypot(bubble.x - x, bubble.y - y) < bubble.radius * settings.size + 4,
    );

  function pop(bubble: Bubble) {
    bubbles = bubbles.filter((other) => other !== bubble);
    const radius = bubble.radius * settings.size;
    splashes.push({ x: bubble.x, y: bubble.y, radius, age: 0, turn: bubble.turn });
    for (const other of bubbles) {
      const far = Math.hypot(other.x - bubble.x, other.y - bubble.y) || 1;
      if (far < radius * 3) other.wobbleSpeed += 1.6 * (1 - far / (radius * 3));
    }
    playSound('pop');
    settings.onPop?.();
  }

  if (!still) {
    host.addEventListener(
      'pointermove',
      (event) => {
        const next = stage.placeOf(event);
        if (hand && !blown) {
          const way = { x: next.x - hand.x, y: next.y - hand.y };
          for (const bubble of bubbles) blowAlong(bubble, next, way);
        }
        hand = next;
        stage.wake();
      },
      { signal, passive: true },
    );
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || blown) return;
        hand = stage.placeOf(event);
        const bubble = bubbleAt(hand);
        if (bubble) pop(bubble);
        else if (bubbles.length < MOST) {
          blown = { bubble: newBubble(hand.x, hand.y, 9), id: event.pointerId };
          bubbles.push(blown.bubble);
          playSound('open');
        }
        stage.wake();
      },
      { signal, passive: true },
    );
    const letGo = (event: PointerEvent) => {
      if (event.pointerId !== blown?.id) return;
      blown.bubble.wobbleSpeed += 2.2;
      blown = null;
      stage.wake();
    };
    // Also when it is let go outside.
    window.addEventListener('pointerup', letGo, { signal });
    window.addEventListener('pointercancel', letGo, { signal });
    host.addEventListener(
      'pointerleave',
      () => {
        if (!blown) hand = null;
      },
      { signal },
    );
  }

  return {
    change(next: BubbleSettings) {
      if (next.colors !== settings.colors) film = filmOf(next.colors);
      settings = next;
      bubbles = bubbles.slice(0, Math.max(settings.count, blown ? MOST : 0));
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
