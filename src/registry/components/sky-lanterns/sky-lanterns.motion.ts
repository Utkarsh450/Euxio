export interface Lantern {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  /** How near it is, from 0 to 1. Near ones are larger and faster. */
  near: number;
  color: number;
  own: number;
  tilt: number;
  /** Seconds since it was lit. */
  age: number;
  /** Set free by a click. It is not replaced when it has left. */
  extra: boolean;
}

export interface Sky {
  width: number;
  height: number;
}

/** Half the width of a lantern at a size of 1. */
export const halfOf = ({ near }: Lantern, size: number) => (9 + near * 21) * size;

export function newLantern(
  sky: Sky,
  color: number,
  random: () => number,
  place?: { x: number; y: number },
): Lantern {
  return {
    x: place?.x ?? random() * sky.width,
    y: place?.y ?? random() * sky.height,
    speedX: 0,
    speedY: place ? -90 : 0,
    near: place ? 0.75 + random() * 0.25 : random() ** 1.6,
    color,
    own: random() * Math.PI * 2,
    tilt: 0,
    age: place ? 0 : 9,
    extra: place !== undefined,
  };
}

/** Lets it rise and sway. Returns whether it is still in the sky. */
export function rise(
  one: Lantern,
  sky: Sky,
  size: number,
  speed: number,
  time: number,
  seconds: number,
): boolean {
  one.age += seconds;
  const goalX = Math.sin(time * 0.5 + one.own) * 9 * (0.4 + one.near) * Math.min(1, speed);
  const goalY = -(12 + one.near * 26) * speed;
  const calm = 1 - Math.exp(-seconds * 1.3);
  one.speedX += (goalX - one.speedX) * calm;
  one.speedY += (goalY - one.speedY) * calm;
  one.x += one.speedX * seconds;
  one.y += one.speedY * seconds;
  const lean = Math.max(-0.45, Math.min(0.45, one.speedX * 0.006));
  one.tilt += (lean - one.tilt) * (1 - Math.exp(-seconds * 4));
  const room = halfOf(one, size) * 3;
  if (one.x < -room) one.x = sky.width + room;
  if (one.x > sky.width + room) one.x = -room;
  return one.y > -room;
}
