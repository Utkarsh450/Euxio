export const incomingCallStyles = {
  root: 'px-2',
  photo: 'relative size-14 shrink-0',
  picture: 'size-full rounded-full object-cover',
  wave: 'absolute inset-0 rounded-full border-2 border-(--widget-green)',
  words: 'min-w-0 flex-1',
  line: 'text-[13px] tabular-nums opacity-60',
  name: 'mt-0.5 truncate text-[17px] font-medium tracking-[-0.01em]',
  buttons: 'flex gap-2',
  button:
    'flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full text-white outline-none focus-visible:ring-3 focus-visible:ring-current focus-visible:ring-inset',
  end: 'bg-[#ff5436]',
  answer: 'bg-[#28c05a]',
  again:
    'mr-2 h-11 cursor-pointer rounded-full bg-current/15 px-4 font-medium outline-none hover:bg-current/22 focus-visible:ring-3 focus-visible:ring-current',
} as const;
