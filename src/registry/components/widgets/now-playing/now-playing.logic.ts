export const partOf = (position: number, duration: number) =>
  duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;

/** Each bar dances at its own speed, so they never move in step. */
export const danceOf = (bar: number) => ({
  scaleY: [0.3, 1, 0.5, 0.85, 0.3],
  transition: { duration: 0.9 + ((bar * 37) % 5) * 0.12, repeat: Infinity, delay: bar * 0.09 },
});
