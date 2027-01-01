export const checklistStyles = {
  root: 'flex w-80 max-w-full flex-col rounded-2xl bg-card p-2 text-card-foreground ring-1 ring-border',
  header: 'flex shrink-0 items-baseline justify-between gap-4 px-3 pt-2 pb-1',
  title: 'text-sm font-medium',
  progress: 'text-xs text-muted-foreground tabular-nums',
  /* Only the items scroll, so the title and the field stay where they are. */
  list: 'relative min-h-0 overflow-y-auto overscroll-contain',
  row: 'overflow-hidden',
  line: 'group/line flex items-center rounded-xl transition-colors hover:bg-secondary/40 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-inset',
  label:
    'group relative flex min-h-11 min-w-0 grow cursor-pointer items-center gap-3 py-2 pl-3 select-none',
  box: 'flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-input text-background transition-colors duration-200 group-has-checked:border-foreground group-has-checked:bg-foreground motion-safe:group-active:scale-90',
  check: 'size-3.5 fill-none stroke-current stroke-3',
  textBox: 'min-w-0 pr-3 text-sm wrap-anywhere',
  /* The line is a background, so it also runs across text that wraps. */
  text: 'bg-[linear-gradient(currentColor,currentColor)] bg-[size:0%_1.5px] bg-[position:0_55%] bg-no-repeat transition-[background-size,color] duration-300 group-has-checked:bg-[size:100%_1.5px] group-has-checked:text-muted-foreground',
  remove:
    'mr-1 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground opacity-0 outline-none transition group-focus-within/line:opacity-100 group-hover/line:opacity-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:opacity-100',
  icon: 'size-4',
  add: 'flex min-h-11 shrink-0 items-center gap-3 rounded-xl pl-3 has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset',
  plus: 'size-5 shrink-0 text-muted-foreground',
  input:
    'min-w-0 grow bg-transparent py-2 pr-3 text-sm outline-none! placeholder:text-muted-foreground',
} as const;
