import type { UsagePart } from './usage-meter.types';

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
export const formatCompact = (value: number) => compact.format(value);

/** How the bar is divided. Past the limit, the parts share the whole bar. */
export function usageShares(parts: readonly UsagePart[], total: number) {
  const used = parts.reduce((sum, { value }) => sum + Math.max(0, value), 0);
  const whole = Math.max(used, total);
  const share = (value: number) => (whole > 0 ? Math.max(0, value) / whole : 0);
  return {
    used,
    left: total - used,
    shares: parts.map(({ value }) => share(value)),
    free: share(total - used),
  };
}
