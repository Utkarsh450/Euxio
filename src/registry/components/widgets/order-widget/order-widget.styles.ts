export const orderWidgetStyles = {
  root: 'flex h-40 flex-col p-2',
  picture:
    'flex h-15 items-center justify-center overflow-hidden rounded-[20px] bg-linear-to-br from-[#fbe3b0] to-[#f3c987] text-[#8a4a12] *:size-10',
  words: 'mt-2 flex justify-between gap-1 px-1.5 text-[13px] tracking-[-0.01em]',
  name: 'truncate font-medium',
  detail: 'truncate text-[11px] opacity-60',
  price: 'font-medium',
  foot: 'mt-auto flex items-center justify-between',
  button:
    'flex size-9 cursor-pointer items-center justify-center rounded-full bg-current/10 outline-none transition-[scale,background-color] hover:bg-current/18 focus-visible:ring-2 focus-visible:ring-current active:scale-90 aria-disabled:cursor-default aria-disabled:opacity-40',
} as const;
