/** In the pixels of the drawing, which is made for a switch 400 wide. */
export const BOARD = { long: 318, wide: 126, thick: 22, round: 44, lift: 34 };
export const WIDE = 400;
/** How far it tips, in radians. */
export const TIPS = 0.195;
const EYE = 1250;

export interface Spot {
  x: number;
  y: number;
}
export interface Camera {
  /** From a place in the room to the picture: x along the board, y across it, z up. */
  see: (x: number, y: number, z: number) => Spot;
  /** From a place on the board, which tips. `up` is the height above its lower side. */
  onBoard: (x: number, y: number, up: number) => Spot;
}

export function cameraOf(tip: number, turn: number, lean: number): Camera {
  const [a, b] = [-0.47 + turn, 0.93 + lean];
  const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
  const [st, ct] = [Math.sin(tip * TIPS), Math.cos(tip * TIPS)];
  const see = (x: number, y: number, z: number): Spot => {
    const [right, down] = [x * ca - y * sa, x * sa + y * ca];
    const scale = EYE / (EYE - (down * sb + z * cb));
    return { x: right * scale, y: (down * cb - z * sb) * scale };
  };
  return {
    see,
    onBoard: (x, y, up) => see(x * ct - up * st, y, BOARD.lift + x * st + up * ct),
  };
}

/** The outline of the board, clockwise, in many short pieces. */
export function outlineOf(grow = 0): readonly Spot[] {
  const [halfLong, halfWide, round] = [
    BOARD.long / 2 + grow,
    BOARD.wide / 2 + grow,
    BOARD.round + grow,
  ];
  const corners = [
    [halfLong - round, -halfWide + round, -Math.PI / 2],
    [halfLong - round, halfWide - round, 0],
    [-halfLong + round, halfWide - round, Math.PI / 2],
    [-halfLong + round, -halfWide + round, Math.PI],
  ] as const;
  return corners.flatMap(([x, y, from], corner) => {
    const arc = Array.from({ length: 13 }, (_, i) => {
      const angle = from + (i / 12) * (Math.PI / 2);
      return { x: x + Math.cos(angle) * round, y: y + Math.sin(angle) * round };
    });
    // The long sides in pieces as well, so that light can fade along them.
    const end = arc.at(-1);
    const next = corners[(corner + 1) % 4];
    if (!end || !next) return arc;
    const start = {
      x: next[0] + Math.cos(next[2]) * round,
      y: next[1] + Math.sin(next[2]) * round,
    };
    const between = Array.from({ length: 27 }, (_, i) => ({
      x: end.x + ((start.x - end.x) * (i + 1)) / 28,
      y: end.y + ((start.y - end.y) * (i + 1)) / 28,
    }));
    return [...arc, ...between];
  });
}

/** How much light reaches a place on the ground. `right` is outward from below the raised end. */
export function lightAt(right: number, down: number, open: number): number {
  const away = right - BOARD.long * 0.4;
  if (away < -50) return 0;
  const out = Math.max(0, away);
  // It ends before the picture does.
  const ends = Math.max(0, 1 - out / 250);
  const cone = Math.max(0, 1 - Math.abs(down) / (74 + out * 0.72));
  return Math.max(
    0,
    Math.min(1, open * Math.exp(-Math.hypot(out, down * 0.6) / 128) * cone * ends * 1.6),
  );
}
