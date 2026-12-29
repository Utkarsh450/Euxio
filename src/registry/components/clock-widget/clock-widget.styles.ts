export const clockWidgetStyles = {
  root: 'mx-auto aspect-square w-40 max-w-full',
  face: 'absolute inset-0 size-full',
  tick: 'stroke-current stroke-[1.3] opacity-70',
  hand: 'stroke-current',
  second: 'stroke-(--widget-tint,var(--widget-orange))',
  middle: 'fill-(--widget-tint,var(--widget-orange))',
  city: 'absolute text-center text-[11px] leading-4 opacity-60',
  bottom: 'inset-x-0 top-[67%]',
  top: 'inset-x-0 top-[23%]',
  left: 'top-1/2 left-[17%] w-[28%] -translate-y-1/2 truncate',
  right: 'top-1/2 right-[17%] w-[28%] -translate-y-1/2 truncate',
} as const;
