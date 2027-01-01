export const boardingWidgetStyles = {
  root: 'overflow-visible bg-transparent p-0 shadow-none ring-0 perspective-[700px]',
  button:
    'relative block h-40 w-full cursor-pointer rounded-(--widget-radius,28px) text-left outline-none focus-visible:ring-3 focus-visible:ring-ring',
  card: 'absolute inset-0 transform-3d',
  side: 'absolute inset-0 flex flex-col rounded-(--widget-radius,30px) p-5 ring-1 ring-inset backface-hidden',
  back: 'rotate-y-180',
  arrow: 'ml-auto size-6 stroke-[2.4]',
  gate: 'text-[34px] leading-none font-medium tracking-[-0.022em]',
  title: 'mt-auto text-[17px] font-medium tracking-[-0.01em]',
  quiet: 'mt-0.5 text-xs opacity-60',
  bars: 'mt-auto flex h-14 items-stretch justify-between',
  bar: 'bg-current',
  hole: 'absolute size-2 rounded-full bg-current/12',
} as const;

/** Like a paper tag, with a hole in each corner. */
export const holes = ['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'right-3 bottom-3'];
