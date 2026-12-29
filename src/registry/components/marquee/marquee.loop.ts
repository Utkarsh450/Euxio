/** Keeps the place between `-size` and 0. One full set later everything looks the same. */
export function wrap(x: number, size: number): number {
  if (size <= 0) return 0;
  const rest = x % size;
  return rest > 0 ? rest - size : rest;
}

/** Sets needed so the row is never empty, also at the moment it starts over. */
export function copiesFor(frame: number, size: number): number {
  if (size <= 0) return 1;
  return Math.min(20, Math.ceil(frame / size) + 1);
}
