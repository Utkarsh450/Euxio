export const swarmSelectStyles = {
  root: 'relative w-76 max-w-full text-sm text-foreground',
  trigger:
    'relative flex h-14 w-full cursor-pointer items-center gap-3 rounded-full bg-card pr-5 pl-4.5 text-left text-base outline-none shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.06),0_10px_20px_-12px_rgb(0_0_0/0.2)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#1a1a1c] dark:shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(255_255_255/0.07)]',
  planet:
    'block shrink-0 rounded-full bg-(--hue) bg-[radial-gradient(circle_at_32%_28%,rgb(255_255_255/0.85),transparent_38%),radial-gradient(circle_at_70%_76%,rgb(0_0_0/0.34),transparent_62%)]',
  door: 'size-6 shadow-[0_0_16px_color-mix(in_srgb,var(--hue)_55%,transparent)]',
  small: 'size-4 transition-transform duration-200 ease-spring',
  grown: 'scale-135',
  name: 'text-muted-foreground',
  value: 'min-w-0 flex-1 truncate font-medium',
  arrow:
    'size-4 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none',
  arrowOpen: 'rotate-180',
  list: 'invisible absolute inset-x-0 top-full z-20 mt-3 rounded-[26px] bg-card p-1.5 shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_24px_44px_-20px_rgb(0_0_0/0.35)] dark:bg-[#1a1a1c] dark:shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(255_255_255/0.07)]',
  closed: 'pointer-events-none',
  option: 'relative flex h-12 cursor-pointer items-center gap-3 rounded-[20px] px-3.5 select-none',
  active: 'absolute inset-0 rounded-[inherit] bg-[color-mix(in_srgb,var(--hue)_13%,transparent)]',
  label: 'relative min-w-0 flex-1 truncate font-medium',
  hint: 'relative text-muted-foreground',
  tick: 'relative size-4',
} as const;
