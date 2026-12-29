const smooth = 'transition-all duration-500 ease-out-soft motion-reduce:transition-none';

export const changeStyles = {
  window: 'absolute inset-0 pb-3 pl-7 mask-r-from-70% mask-t-from-65%',
  panel:
    'flex h-full flex-col justify-end rounded-bl-card border-b border-l border-border/70 bg-card pb-2 shadow-[-12px_12px_40px_rgb(0_0_0/0.08)] dark:shadow-[-12px_12px_40px_rgb(0_0_0/0.35)]',
  preview: 'mb-2 flex grow flex-col justify-end gap-6 rounded-bl-2xl bg-background px-6 pb-6',
  setting: 'flex items-center gap-4',
  toggle: 'relative h-5 w-9 rounded-full bg-secondary',
  toggleOn: `relative h-5 w-9 rounded-full ${smooth}`,
  knob: 'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm',
  knobOn: 'absolute top-0.5 right-0.5 size-4 rounded-full bg-white shadow-sm',
  bar: 'h-2 rounded-full bg-secondary',
  track: 'h-1.5 rounded-full bg-secondary',
  fill: `h-full w-3/5 rounded-full ${smooth}`,
  buttons: 'relative mt-7 flex gap-3 text-small font-medium',
  button: `inline-flex h-9 items-center px-4 ${smooth}`,
  save: 'text-white',
  cancel: 'border border-border bg-card',
  /* The frame moves from one button to the other. */
  frame: `absolute -inset-y-1 border-[1.5px] border-[#2f6bed] ${smooth}`,
  corner: 'absolute size-1.5 border border-[#2f6bed] bg-white',
  tags: 'absolute bottom-full -left-0.5 mb-1.5 flex gap-1 text-caption whitespace-nowrap text-white',
  tag: 'rounded-[5px] bg-[#2f6bed] px-1.5 py-0.5',
  control:
    'mx-2 flex h-11 items-center gap-4 rounded-control px-4 text-small transition-colors duration-300 data-active:bg-muted',
  label: 'w-14',
  swatches: 'flex gap-2.5',
  swatch:
    'size-4 rounded-full ring-0 ring-current transition-shadow duration-300 data-active:ring-4 motion-reduce:transition-none',
  value: 'font-mono text-caption text-muted-foreground',
  slider: 'relative h-1 w-28 rounded-full bg-secondary',
  sliderFill: `absolute inset-y-0 left-0 rounded-full bg-foreground ${smooth}`,
  sliderKnob: `absolute top-1/2 size-3.5 -translate-1/2 rounded-full border border-border bg-white shadow-sm ${smooth}`,
} as const;
