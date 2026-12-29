export const focusTimerStyles = {
  root: 'px-2.5',
  button:
    'relative flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-current/15 outline-none transition-[scale,background-color] hover:bg-current/22 focus-visible:ring-3 focus-visible:ring-current active:scale-92',
  main: 'bg-(--widget-tint,var(--widget-purple))/28 text-(--widget-tint,var(--widget-purple)) hover:bg-(--widget-tint,var(--widget-purple))/36',
  icon: 'absolute',
  words:
    'ml-auto flex items-baseline gap-2 pr-4 text-[17px] tracking-[-0.01em] text-(--widget-tint,var(--widget-purple))',
  time: 'text-[36px] leading-none font-medium tracking-[-0.022em]',
} as const;
