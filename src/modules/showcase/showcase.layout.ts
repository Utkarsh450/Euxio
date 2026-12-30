/** One row of the grid is 8 pixels. Small rows let cards of any height pack closely. */
const ROW = 8;
/** The frame, the name and the description around a demo. */
const FRAME = 82;
const GAP = 16;

/** How many rows a card takes, for a demo of this height in pixels. */
export const rowSpan = (demoHeight: number) => Math.ceil((demoHeight + FRAME + GAP) / ROW);

/** In winter, snow settles on three cards near the top, however many there are. */
export const hasSnow = (index: number) => index === 1 || index === 5 || index === 8;
