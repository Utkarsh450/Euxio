const colors = ['#fb7185', '#f59e0b', '#a78bfa', '#38bdf8'] as const;

/** The small dots around the heart, evenly spread. Every second one flies less far. */
export function burstDots(count = 10) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const distance = index % 2 === 0 ? 30 : 23;
    return {
      x: Math.round(Math.cos(angle) * distance * 10) / 10,
      y: Math.round(Math.sin(angle) * distance * 10) / 10,
      color: colors[index % colors.length] ?? colors[0],
    };
  });
}

/** The count people see while their own like is still being saved. */
export const shownCount = (count: number, liked: boolean, shown: boolean) =>
  Math.max(0, count + Number(shown) - Number(liked));

const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
/** 1284 becomes 1.3K. */
export const formatCount = (count: number) => short.format(count);
