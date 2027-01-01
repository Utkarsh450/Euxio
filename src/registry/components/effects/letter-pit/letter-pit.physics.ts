export interface Ball {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  radius: number;
  /** In radians, and in radians a second. */
  angle: number;
  spin: number;
}

/** The pointer that holds a ball. */
export interface Grip {
  ball: Ball;
  x: number;
  y: number;
}

export interface Pit {
  width: number;
  height: number;
  gravity: number;
  bounce: number;
}

const FALL = 2600;
const STEP = 1 / 240;
/** Slower than this, a ball stops instead of bouncing forever. */
const QUIET = 70;
const FASTEST = 2600;
const DRAG = 0.35;
/** What is left of the speed after touching something for one step. */
const ROLL = 0.994;
/** Below this surface speed, in pixels a second, friction holds a letter instead of slowing it. */
const HOLDS = 45;
const rolled = (spin: number, radius: number) =>
  spin * (Math.abs(spin) * radius < HOLDS ? 0.8 : ROLL);
const within = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Keeps a ball between the walls and on the floor. It may fly out at the top and falls back. */
function meetWalls(ball: Ball, { width, height, bounce }: Pit) {
  const { radius } = ball;
  const inside = Math.max(radius, Math.min(width - radius, ball.x));
  if (inside !== ball.x) {
    if ((ball.x - inside) * ball.speedX > 0) ball.speedX *= -bounce;
    ball.x = inside;
  }
  if (ball.y > height - radius) {
    ball.y = height - radius;
    ball.speedY = ball.speedY > QUIET ? -ball.speedY * bounce : Math.min(0, ball.speedY);
    // The floor grips it, so it rolls, and slowly stops.
    const slip = ball.speedX - ball.spin * radius;
    ball.speedX = (ball.speedX - slip * 0.08) * ROLL;
    ball.spin = rolled(ball.spin + (slip * 0.16) / radius, radius);
  }
}

/** Pushes two balls apart that are in the same place. A held one does not give way. */
function meet(one: Ball, two: Ball, bounce: number, held: Ball | undefined) {
  const x = two.x - one.x;
  const y = two.y - one.y;
  const room = one.radius + two.radius;
  const far = Math.hypot(x, y) || 0.01;
  if (far >= room) return;
  const [toX, toY] = [x / far, y / far];
  const shareOne = one === held ? 0 : two === held ? 1 : 0.5;
  const shareTwo = 1 - shareOne;
  const deep = room - far;
  one.x -= toX * deep * shareOne;
  one.y -= toY * deep * shareOne;
  two.x += toX * deep * shareTwo;
  two.y += toY * deep * shareTwo;
  // They rub against each other until both surfaces move the same way.
  const slip =
    (one.speedX - two.speedX) * -toY +
    (one.speedY - two.speedY) * toX +
    one.spin * one.radius +
    two.spin * two.radius;
  one.spin = rolled(one.spin - (slip * 0.06) / one.radius, one.radius);
  two.spin = rolled(two.spin - (slip * 0.06) / two.radius, two.radius);
  one.speedX += toY * slip * 0.03;
  one.speedY -= toX * slip * 0.03;
  two.speedX -= toY * slip * 0.03;
  two.speedY += toX * slip * 0.03;
  const closing = (one.speedX - two.speedX) * toX + (one.speedY - two.speedY) * toY;
  if (closing <= 0) return;
  const kick = closing * (closing > QUIET ? 1 + bounce : 1);
  one.speedX -= toX * kick * shareOne;
  one.speedY -= toY * kick * shareOne;
  two.speedX += toX * kick * shareTwo;
  two.speedY += toY * kick * shareTwo;
}

/** Moves all balls. Small steps of the same length, so every device gets the same movement. */
export function movePit(balls: readonly Ball[], pit: Pit, seconds: number, grip: Grip | null) {
  const steps = Math.max(1, Math.round(seconds / STEP));
  const time = seconds / steps;
  const slower = Math.exp(-DRAG * time);
  for (let step = 0; step < steps; step += 1) {
    for (const ball of balls) {
      if (ball === grip?.ball) {
        // Fast enough to be there soon, so it also hits others with the speed of your hand.
        ball.speedX = within((grip.x - ball.x) * 30, FASTEST);
        ball.speedY = within((grip.y - ball.y) * 30, FASTEST);
        ball.spin *= 0.98;
      } else {
        ball.speedY += FALL * pit.gravity * time;
        ball.speedX *= slower;
        ball.speedY *= slower;
        ball.spin *= slower * slower;
      }
      ball.x += ball.speedX * time;
      ball.y += ball.speedY * time;
      ball.angle += ball.spin * time;
    }
    for (const [at, one] of balls.entries()) {
      for (const two of balls.slice(at + 1)) meet(one, two, pit.bounce, grip?.ball);
    }
    for (const ball of balls) meetWalls(ball, pit);
  }
}

/** Throws balls away from a place, the near ones the most, and always a little up. */
export function blast(balls: readonly Ball[], x: number, y: number, reach: number) {
  for (const ball of balls) {
    const far = Math.hypot(ball.x - x, ball.y - y) || 1;
    const strength = Math.max(0, 1 - far / reach);
    ball.speedX += ((ball.x - x) / far) * 1500 * strength;
    ball.speedY += ((ball.y - y) / far) * 900 * strength - 900 * strength;
    ball.spin += ((ball.x - x) / far) * 14 * strength;
  }
}

/** Where the balls start: above the pit, in rows, in the order of the text. */
export function pourBalls(radii: readonly number[], width: number, random: () => number): Ball[] {
  const widest = Math.max(1, ...radii);
  const perRow = Math.max(1, Math.floor(width / (widest * 2.1)));
  return radii.map((radius, at) => {
    const row = Math.floor(at / perRow);
    const inRow = Math.min(perRow, radii.length - row * perRow);
    const place = (at % perRow) - (inRow - 1) / 2;
    return {
      x: width / 2 + place * widest * 2.1 + (random() - 0.5) * 6,
      y: -widest * (1.5 + row * 2.4) - random() * widest * 2,
      speedX: (random() - 0.5) * 60,
      speedY: 0,
      radius,
      angle: (random() - 0.5) * 0.6,
      spin: (random() - 0.5) * 3,
    };
  });
}
