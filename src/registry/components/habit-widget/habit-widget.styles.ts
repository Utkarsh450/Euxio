export const habitWidgetStyles = {
  root: 'flex h-40 flex-col',
  glow: 'pointer-events-none absolute -right-14 -bottom-14 -z-1 size-44 bg-[radial-gradient(closest-side,currentColor,color-mix(in_srgb,currentColor_38%,transparent)_42%,color-mix(in_srgb,currentColor_8%,transparent)_78%,transparent)]',
  quiet: 'text-[13px] opacity-60',
  name: 'mt-1.5 text-[17px] font-medium tracking-[-0.01em]',
  button:
    'mt-auto ml-auto cursor-pointer rounded-full bg-black/45 text-white outline-none focus-visible:ring-3 focus-visible:ring-current',
  icon: 'relative flex size-6 items-center justify-center *:absolute *:*:size-6',
} as const;
