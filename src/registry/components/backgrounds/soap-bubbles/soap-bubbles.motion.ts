export interface Bubble {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  radius: number;
  /** Radians. The colors turn slowly. */
  turn: number;
  /** Seconds it has lived. It also decides how it sways. */
  age: number;
  /** How much it is out of shape, and how fast that changes. */
  wobble: number;
  wobbleSpeed: number;
}

export interface Room {
  width: number;
  height: number;
}

export const LARGEST = 90;

export const newBubble = (x: number, y: number, radius: number, age = 0): Bubble => ({
  x,
  y,
  speedX: 0,
  speedY: 0,
  radius,
  turn: age * 1.7,
  age,
  wobble: 0,
  wobbleSpeed: 0,
});

/** Small ones are more common than large ones. */
export const someRadius = (random: () => number) => 14 + 40 * random() ** 1.8;

/** Moves one bubble. The small ones rise a little faster. */
export function drift(bubble: Bubble, speed: number, seconds: number) {
  bubble.age += seconds;
  bubble.turn += seconds * 0.35;
  const rise = -(20 + 260 / bubble.radius) * speed;
  const sway = Math.sin(bubble.age * 0.9 + bubble.radius) * 12 * speed;
  const follow = 1 - Math.exp(-seconds * 1.6);
  bubble.speedX += (sway - bubble.speedX) * follow;
  bubble.speedY += (rise - bubble.speedY) * follow;
  bubble.x += bubble.speedX * seconds;
  bubble.y += bubble.speedY * seconds;
  // The film swings back into a ball.
  const steps = Math.max(1, Math.round(seconds * 240));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    bubble.wobbleSpeed += (-bubble.wobble * 220 - bubble.wobbleSpeed * 4) * time;
    bubble.wobble += bubble.wobbleSpeed * time;
  }
}

/** A hand that passes blows them along. */
export function blowAlong(
  bubble: Bubble,
  hand: { x: number; y: number },
  way: { x: number; y: number },
) {
  const far = Math.hypot(bubble.x - hand.x, bubble.y - hand.y);
  const near = 1 - far / (bubble.radius + 90);
  if (near <= 0) return;
  bubble.speedX = Math.max(-420, Math.min(420, bubble.speedX + way.x * near * 3));
  bubble.speedY = Math.max(-420, Math.min(420, bubble.speedY + way.y * near * 3));
  bubble.wobbleSpeed += Math.min(2.4, Math.hypot(way.x, way.y) * near * 0.09);
}

/** Bubbles that touch push each other away softly. */
export function keepApart(bubbles: readonly Bubble[], seconds: number) {
  for (const [at, one] of bubbles.entries()) {
    for (const two of bubbles.slice(at + 1)) {
      const x = two.x - one.x;
      const y = two.y - one.y;
      const far = Math.hypot(x, y) || 0.01;
      const deep = one.radius + two.radius - far;
      if (deep <= 0) continue;
      const push = (deep / far) * 14 * seconds;
      const heavy = one.radius ** 2 / (one.radius ** 2 + two.radius ** 2);
      one.speedX -= x * push * (1 - heavy) * 4;
      one.speedY -= y * push * (1 - heavy) * 4;
      two.speedX += x * push * heavy * 4;
      two.speedY += y * push * heavy * 4;
    }
  }
}

export const isAway = ({ x, y, radius }: Bubble, { width }: Room) =>
  y < -radius * 1.2 || x < -radius * 1.5 || x > width + radius * 1.5;
