export const flightWidgetStyles = {
  root: 'flex h-40 flex-col',
  quiet: 'text-[13px] opacity-60',
  left: 'mt-0.5 text-[24px] leading-tight font-medium tracking-[-0.022em] tabular-nums',
  way: 'relative mt-2 h-5',
  line: 'absolute inset-x-0 top-1/2 h-0.75 -translate-y-1/2 overflow-hidden rounded-full bg-current/20',
  done: 'size-full origin-left bg-(--widget-tint,var(--widget-orange))',
  plane: 'absolute top-0 -ml-2.5 size-5 text-current',
  stops: 'mt-auto flex justify-between text-[11px]',
  code: 'block text-[17px] font-medium tracking-[-0.01em]',
  end: 'text-right',
  city: 'opacity-60',
} as const;
