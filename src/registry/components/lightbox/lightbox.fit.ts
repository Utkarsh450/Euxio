export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The largest place for a picture on the screen, with room for the buttons and its name. */
export function fitOn(screen: { width: number; height: number }, ratio: number): Frame {
  const side = screen.width < 640 ? 12 : 76;
  const [wide, high] = [screen.width - side * 2, screen.height - 152];
  const width = Math.max(1, Math.min(wide, high * ratio));
  const height = width / ratio;
  return { x: (screen.width - width) / 2, y: (screen.height - height) / 2, width, height };
}

/** What letting go means. A quick flick counts as much as a long way. */
export function meaningOf(
  moved: { x: number; y: number },
  speed: { x: number; y: number },
): 'close' | 'next' | 'back' | 'stay' {
  const [x, y] = [moved.x + speed.x * 0.18, moved.y + speed.y * 0.18];
  if (Math.abs(y) > Math.abs(x)) return Math.abs(y) > 110 ? 'close' : 'stay';
  if (Math.abs(x) < 90) return 'stay';
  return x < 0 ? 'next' : 'back';
}
