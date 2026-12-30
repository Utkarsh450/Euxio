/** Full colors for shapes. Each one keeps its meaning: blue is chosen or at work, green is good. */
export const hues = {
  blue: '#4d7cdc',
  teal: '#00a3a3',
  orange: '#ff7a1a',
  green: '#12a150',
  pink: '#e8437f',
  amber: '#f5a300',
  red: '#e5383b',
} as const;
export type HueName = keyof typeof hues;

/** Next to each other they are easy to tell apart, also for most people who see colors differently. */
const row = [hues.blue, hues.orange, hues.teal, hues.amber, hues.pink, hues.green] as const;
export const hueAt = (index: number): string => row[index % row.length] ?? hues.blue;

/** A light surface with readable words on it. */
export const tints = {
  blue: 'bg-[#4d7cdc]/12 text-[#3a62b8] dark:bg-[#4d7cdc]/28 dark:text-[#b8ccf8]',
  green: 'bg-[#12a150]/14 text-[#0b6b35] dark:bg-[#12a150]/26 dark:text-[#8ff0b8]',
  amber: 'bg-[#f5a300]/20 text-[#7a4b00] dark:bg-[#f5a300]/22 dark:text-[#ffd27a]',
  red: 'bg-[#e5383b]/12 text-[#b3191d] dark:bg-[#e5383b]/26 dark:text-[#ffb0b0]',
} as const;
