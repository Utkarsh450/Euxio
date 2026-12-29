export const waterWidgetStyles = {
  root: 'mx-auto aspect-square w-40 max-w-full p-0',
  button:
    'relative size-full cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-current focus-visible:ring-inset',
  water: 'absolute inset-x-0 top-0 h-full',
  wave: 'absolute top-0 left-0 h-[120%] w-[200%]',
  back: 'fill-[#64b5ff] opacity-55',
  front: 'fill-(--widget-tint-fill,#0b72e0)',
  words: 'absolute inset-x-0 top-7 flex flex-col items-center',
  label: 'text-[10px] tracking-[0.06em] uppercase opacity-85',
  amount: 'mt-1 flex text-[26px] leading-none font-medium tracking-[-0.022em]',
} as const;
