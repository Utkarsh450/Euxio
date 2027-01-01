/** How a letter is pulled out of shape. All zero when it rests. */
export interface Jelly {
  /** Taller above 0, flatter below. */
  tall: number;
  tallSpeed: number;
  /** Leans to the right above 0. */
  lean: number;
  leanSpeed: number;
}

export const newJelly = (): Jelly => ({ tall: 0, tallSpeed: 0, lean: 0, leanSpeed: 0 });

const STEP = 1 / 240;
const LONGEST = 1.1;
const FLATTEST = -0.55;
const within = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value));

/** What the hand wants of the letter it holds. */
export interface Hold {
  at: number;
  tall: number;
  lean: number;
}

/** Moves the row. Every letter pulls on its neighbors, so a poke runs through the word. */
export function wobble(
  row: readonly Jelly[],
  seconds: number,
  softness: number,
  hold: Hold | null,
) {
  const steps = Math.max(1, Math.round(seconds / STEP));
  const time = seconds / steps;
  const stiff = 330 / softness;
  const loss = 7.5 / Math.sqrt(softness);
  for (let step = 0; step < steps; step += 1) {
    const before = row.map(({ tall, lean }) => ({ tall, lean }));
    for (const [at, jelly] of row.entries()) {
      if (hold?.at === at) {
        const follow = 1 - Math.exp(-time * 28);
        jelly.tall += (hold.tall - jelly.tall) * follow;
        jelly.lean += (hold.lean - jelly.lean) * follow;
        jelly.tallSpeed = 0;
        jelly.leanSpeed = 0;
        continue;
      }
      const sides = [before[at - 1], before[at + 1]].filter((side) => side !== undefined);
      const pullTall = sides.reduce((sum, side) => sum + side.tall - jelly.tall, 0);
      const pullLean = sides.reduce((sum, side) => sum + side.lean - jelly.lean, 0);
      jelly.tallSpeed += (-jelly.tall * stiff + pullTall * 120 - jelly.tallSpeed * loss) * time;
      jelly.leanSpeed += (-jelly.lean * stiff + pullLean * 120 - jelly.leanSpeed * loss) * time;
      jelly.tall = within(jelly.tall + jelly.tallSpeed * time, FLATTEST, LONGEST);
      jelly.lean = within(jelly.lean + jelly.leanSpeed * time, -0.8, 0.8);
    }
  }
}

export const rests = ({ tall, tallSpeed, lean, leanSpeed }: Jelly) =>
  Math.abs(tall) + Math.abs(lean) < 0.002 && Math.abs(tallSpeed) + Math.abs(leanSpeed) < 0.03;

/** The same amount of jelly, so a tall letter is thin. */
export function shapeOf({ tall, lean }: Jelly): string {
  const high = 1 + tall;
  const wide = 1 / Math.sqrt(high);
  return `skewX(${(-lean).toFixed(4)}rad) scale(${wide.toFixed(4)}, ${high.toFixed(4)})`;
}
