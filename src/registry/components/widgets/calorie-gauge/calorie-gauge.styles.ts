export const calorieGaugeStyles = {
  root: 'relative flex h-40 flex-col items-center justify-end',
  svg: 'absolute inset-x-0 top-3 mx-auto size-34 rotate-135',
  track: 'fill-none stroke-current stroke-11 opacity-8',
  arc: 'fill-none stroke-11',
  icon: 'absolute top-12.5 flex size-10 items-center justify-center rounded-full *:size-6 before:absolute before:-inset-2 before:-z-1 before:bg-[radial-gradient(closest-side,currentColor,transparent)] before:opacity-20',
  value: 'text-[21px] leading-tight font-medium tracking-[-0.022em]',
  label: 'text-xs opacity-60',
} as const;
