export interface Point {
  x: number;
  y: number;
}

export interface Koi {
  /** From the nose to the tail. */
  spine: Point[];
  heading: number;
  speed: number;
  /** Where it is in its stroke. */
  stroke: number;
  /** Where it is going when there is no food. */
  goal: Point;
  /** From 0 to 1, so every fish is itself. */
  own: number;
}

export interface Pond {
  width: number;
  height: number;
}

export const JOINTS = 14;
const CALM = 42;
const HUNGRY = 190;

const somewhere = ({ width, height }: Pond, random: () => number) => ({
  x: width * (0.06 + random() * 0.88),
  y: height * (0.08 + random() * 0.84),
});

export function newKoi(pond: Pond, random: () => number): Koi {
  const nose = somewhere(pond, random);
  const heading = random() * Math.PI * 2;
  return {
    spine: Array.from({ length: JOINTS }, (_, at) => ({
      x: nose.x - Math.cos(heading) * at * 7,
      y: nose.y - Math.sin(heading) * at * 7,
    })),
    heading,
    speed: CALM,
    stroke: random() * 6,
    goal: somewhere(pond, random),
    own: random(),
  };
}

const turnTo = (from: number, to: number) => {
  const off = to - from;
  return off - Math.round(off / (Math.PI * 2)) * Math.PI * 2;
};

/** Moves one fish. `food` is what it is after, if anything. `gap` is the length of one joint. */
export function swim(
  koi: Koi,
  school: readonly Koi[],
  food: Point | null,
  pond: Pond,
  gap: number,
  seconds: number,
  random: () => number,
) {
  const [nose, ...rest] = koi.spine;
  if (!nose || seconds <= 0) return;
  if (Math.hypot(koi.goal.x - nose.x, koi.goal.y - nose.y) < 50) koi.goal = somewhere(pond, random);
  const goal = food ?? koi.goal;
  let wayX = goal.x - nose.x;
  let wayY = goal.y - nose.y;
  const far = Math.hypot(wayX, wayY) || 1;
  wayX /= far;
  wayY /= far;
  // They keep out of each other's way.
  for (const other of school) {
    const near = other.spine[3];
    if (other === koi || !near) continue;
    const x = nose.x - near.x;
    const y = nose.y - near.y;
    const apart = Math.hypot(x, y) || 1;
    const room = gap * 9;
    if (apart < room) {
      const push = (1 - apart / room) * (food ? 0.5 : 1.3);
      wayX += (x / apart) * push;
      wayY += (y / apart) * push;
    }
  }
  const pace = food ? HUNGRY * (0.8 + koi.own * 0.4) : CALM * (0.75 + koi.own * 0.6);
  koi.speed += (pace - koi.speed) * (1 - Math.exp(-seconds * (food ? 3 : 1.1)));
  const most = (food ? 5.2 : 1.3) * seconds;
  const turn = turnTo(koi.heading, Math.atan2(wayY, wayX));
  koi.heading += Math.max(-most, Math.min(most, turn * Math.min(1, seconds * 4)));
  koi.stroke += seconds * (2.6 + koi.speed * 0.055);
  // The head swings a little, and the body follows it like a wave.
  const swing = koi.heading + Math.sin(koi.stroke) * (0.2 + Math.min(0.2, koi.speed / 700));
  nose.x += Math.cos(swing) * koi.speed * seconds;
  nose.y += Math.sin(swing) * koi.speed * seconds;
  let before = nose;
  for (const joint of rest) {
    const x = joint.x - before.x;
    const y = joint.y - before.y;
    const long = Math.hypot(x, y) || 1;
    joint.x = before.x + (x / long) * gap;
    joint.y = before.y + (y / long) * gap;
    before = joint;
  }
}

/** Half the width of the body at a joint, as a part of the length of a joint. */
export function girth(at: number): number {
  const along = at / (JOINTS - 1);
  return 1.55 * Math.sin(Math.PI * Math.min(1, along * 0.86 + 0.12) ** 0.72) ** 0.8 + 0.16;
}
