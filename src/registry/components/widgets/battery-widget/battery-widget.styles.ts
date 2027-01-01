export const batteryWidgetStyles = {
  root: 'flex h-40 flex-col items-center justify-between py-5',
  level: 'flex items-center text-[30px] leading-none font-medium tracking-[-0.022em]',
  bolt: 'mr-1 size-6',
  cells: 'flex w-full gap-1.5',
  cell: 'relative h-11 flex-1 overflow-hidden rounded-[9px] bg-current/10',
  fill: 'absolute inset-0 origin-bottom transition-colors duration-300',
  shine: 'absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/45 to-transparent',
  note: 'text-[13px] opacity-60',
} as const;
