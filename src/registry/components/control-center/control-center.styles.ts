export const controlCenterStyles = {
  root: 'grid h-40 grid-cols-[minmax(0,1fr)_minmax(4.625rem,1fr)] gap-3 overflow-visible bg-transparent p-0 shadow-none ring-0',
  slider:
    'relative cursor-grab touch-none overflow-hidden rounded-full ring-1 ring-inset active:cursor-grabbing has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
  fill: 'absolute inset-0 origin-bottom bg-current/84',
  icon: 'pointer-events-none absolute inset-x-0 top-5 flex justify-center text-white mix-blend-difference *:size-6',
  buttons: 'flex flex-col items-center justify-between',
  button:
    'flex aspect-square h-[calc(50%-0.375rem)] cursor-pointer items-center justify-center rounded-full ring-1 ring-inset outline-none transition-colors duration-200 *:size-7 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
  on: 'bg-(--widget-tint-fill,#ffb224) text-black',
} as const;
