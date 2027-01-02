export const fuseButtonStyles = {
  root: 'relative inline-flex max-w-full flex-col items-center',
  button:
    'relative flex h-15 min-w-60 max-w-full cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(180deg,#3b3b3f,#1e1e20_45%,#151516)] px-8 text-base font-medium text-white outline-none shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.3),inset_0_-1px_1px_rgb(0_0_0/0.6),0_10px_20px_-10px_rgb(0_0_0/0.55)] transition-[scale] duration-300 select-none [-webkit-touch-callout:none] focus-visible:outline-3 focus-visible:outline-offset-12 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
  lit: 'scale-98',
  busy: 'cursor-default',
  /* The light of the spark on its surface, and the heat that builds up inside. */
  light:
    'pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(130px_90px_at_var(--fire-x)_var(--fire-y),rgb(255_170_70/0.85),rgb(255_110_30/0.28)_45%,transparent_75%)] opacity-(--fire)',
  heat: 'pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(90deg,#7c1606,#d8420b,#7c1606)] opacity-[calc(var(--heat,0)*0.62)]',
  danger:
    'bg-[linear-gradient(180deg,#ea4a4f,#cb232a_50%,#ad1a20)] shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.45),0_12px_26px_-10px_rgb(203_35_42/0.75)]',
  accent:
    'bg-[linear-gradient(180deg,#6b95ec,#4873cd_50%,#3a62b8)] shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.45),0_12px_26px_-10px_rgb(72_115_205/0.75)]',
  fire: 'pointer-events-none absolute -inset-38',
  canvas: 'z-1 text-foreground',
  words: 'relative grid *:col-start-1 *:row-start-1',
  word: 'flex items-center justify-center gap-2 whitespace-nowrap *:[svg]:size-4.5',
  error: 'absolute inset-x-0 top-full mt-5 text-center text-sm text-balance text-destructive',
} as const;
