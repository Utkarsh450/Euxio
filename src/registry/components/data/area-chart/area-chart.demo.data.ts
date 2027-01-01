/** Made-up visitors that look real: a slow rise, busy weekdays and a few surprises. */
function visits(count: number, base: number, seed: number) {
  return Array.from({ length: count }, (_, index) => {
    const week = Math.sin(((index + seed) / 7) * Math.PI * 2) * 0.16;
    const slow = Math.sin((index + seed * 3) / 9) * 0.22;
    const surprise = Math.sin((index + seed) * 12.9) * 0.1;
    return Math.round(base * (0.8 + index / count / 2 + week + slow + surprise));
  });
}

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const days = Array.from({ length: 90 }, (_, index) =>
  day.format(new Date(Date.UTC(2026, 8, 28 + index))),
);
const desktop = visits(90, 420, 2);
const mobile = visits(90, 240, 5);

export const periods = [
  { value: 14, label: '2W' },
  { value: 30, label: '1M' },
  { value: 90, label: '3M' },
] as const;

export const visitors = (count: number) => ({
  labels: days.slice(-count),
  series: [
    { id: 'mobile', label: 'Mobile', values: mobile.slice(-count), color: '#ff5fa2' },
    { id: 'desktop', label: 'Desktop', values: desktop.slice(-count), color: '#7a5cff' },
  ],
});
