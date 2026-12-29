export const switchWidgetStyles = {
  root: 'flex h-40 cursor-pointer flex-col has-focus-visible:ring-3 has-focus-visible:ring-current',
  glow: 'pointer-events-none absolute -right-14 -bottom-14 -z-1 size-44 bg-[radial-gradient(closest-side,currentColor,color-mix(in_srgb,currentColor_38%,transparent)_42%,color-mix(in_srgb,currentColor_8%,transparent)_78%,transparent)]',
  icon: 'flex size-10 items-center justify-center rounded-full text-white transition-colors duration-300 *:size-5.5',
  label: 'mt-auto text-[17px] font-medium tracking-[-0.01em]',
  row: 'flex items-end justify-between gap-2',
  status: 'min-w-0 truncate pb-0.5 text-[13px] opacity-60',
  track:
    'flex h-7.5 w-12.5 shrink-0 items-center rounded-full px-0.75 transition-colors duration-300',
  thumb: 'size-6 rounded-full bg-white shadow-[0_2px_5px_rgb(0_0_0/0.25)]',
} as const;
