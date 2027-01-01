export const countdownPillStyles = {
  icon: 'flex size-13 shrink-0 items-center justify-center rounded-full bg-current/18',
  mark: 'size-6 text-(--widget-tint,var(--widget-red))',
  words: 'min-w-0 flex-1',
  title: 'truncate text-[13px] opacity-60',
  line: 'mt-0.5 text-base font-medium tracking-[-0.01em]',
  time: 'text-[22px] font-medium tracking-[-0.022em]',
  soon: 'text-(--widget-tint,var(--widget-orange))',
  join: 'h-11 shrink-0 cursor-pointer rounded-full bg-[#30d158] px-4 font-medium text-black outline-none transition-[scale,background-color] hover:bg-[#4be071] focus-visible:ring-3 focus-visible:ring-current focus-visible:ring-inset active:scale-95',
} as const;
