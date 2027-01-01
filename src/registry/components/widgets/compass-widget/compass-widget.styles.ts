export const compassWidgetStyles = {
  root: 'mx-auto aspect-square w-40 max-w-full',
  dial: 'absolute inset-0',
  svg: 'size-full',
  tick: 'stroke-current stroke-[0.7] opacity-45',
  strong: 'opacity-100',
  letter: 'fill-current text-[7.5px] font-medium opacity-75',
  north: 'fill-(--widget-tint,var(--widget-red)) opacity-100',
  pointer: 'fill-current',
  middle: 'absolute inset-0 flex flex-col items-center justify-center',
  degrees: 'text-[22px] leading-none font-medium tracking-[-0.022em]',
  name: 'mt-0.5 text-[11px] opacity-60',
} as const;
