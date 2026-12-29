/** Frames in a row that must be slow. One slow frame says nothing. */
const PATIENCE = 24;
const SLOW = 1 / 40;
const LEAST = 0.4;

/** Watches the frame times, and asks for fewer pixels on a device that cannot keep up. */
export function createPace() {
  let slow = 0;
  let share = 1;
  return {
    /** The part of the pixels to draw, from 0.4 to 1. It only ever goes down. */
    next(seconds: number): number {
      slow = seconds > SLOW ? slow + 1 : Math.max(0, slow - 2);
      if (slow >= PATIENCE && share > LEAST) {
        share = Math.max(LEAST, share * 0.75);
        slow = 0;
      }
      return share;
    },
  };
}
