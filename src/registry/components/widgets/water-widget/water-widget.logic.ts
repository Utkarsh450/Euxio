export const liters = (amount: number) => (amount / 1000).toFixed(1);

/** How far the water stands below the top, in percent. The waves stay in sight at both ends. */
export function surfaceOf(amount: number, goal: number): number {
  const part = goal > 0 ? Math.min(1, Math.max(0, amount / goal)) : 0;
  return 92 - part * 80;
}

/** A wave that fits to itself, so it can run without a seam. Two waves wide. */
export function wavePath(height: number): string {
  const wave = `q25,${-height} 50,0 t50,0`;
  return `M0,${height} ${wave} ${wave} V120 H0 Z`;
}
