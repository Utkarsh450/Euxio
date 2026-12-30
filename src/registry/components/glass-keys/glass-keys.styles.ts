export const glassKeysStyles = {
  root: 'group/keys flex flex-col items-center justify-center gap-[2.2em] px-4 py-10 [font-size:clamp(0.55rem,2cqw,1rem)]',
  list: 'm-0 flex w-full list-none justify-center gap-[1.4em] p-0',
  item: 'm-0 flex max-w-full min-w-0 flex-col items-center text-center',
  key: 'relative block cursor-pointer rounded-[30%/30%] outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring group-data-plain/keys:bg-[linear-gradient(160deg,var(--from),var(--to))] group-data-waiting/keys:bg-[linear-gradient(160deg,var(--from),var(--to))]',
  /* All of them get the same share of the row. */
  slot: 'w-[8.6em]',
  square: 'aspect-square w-full',
  bar: 'h-[6em] w-[min(30em,82cqw)] rounded-[2em]!',
  letter:
    'pointer-events-none absolute inset-x-0 top-[13%] text-center text-[4.1em] leading-none font-medium text-white select-none [text-shadow:0_0.03em_0.12em_rgb(0_0_0/0.35)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/key:-translate-y-[6%] motion-safe:group-active/key:translate-y-[7%] motion-safe:group-data-down/key:translate-y-[7%]',
  name: 'mt-[1.5em] block max-w-full truncate text-[max(0.75rem,1em)] font-medium',
  detail: 'block max-w-full truncate text-[max(0.75rem,1em)] text-muted-foreground',
} as const;
