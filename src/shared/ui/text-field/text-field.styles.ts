export const textFieldStyles = {
  /* A soft filled field without lines. In use it gets darker, and its label takes the accent color. */
  field:
    'group/field relative block cursor-text rounded-[18px] bg-muted px-4 pt-2.5 pb-3 transition-colors duration-150 hover:bg-secondary/70 focus-within:bg-secondary! has-aria-invalid:bg-destructive/8',
  labelRow: 'flex items-baseline justify-between gap-4',
  label:
    'before:absolute before:inset-0 before:cursor-text text-[0.8125rem] font-medium text-muted-foreground transition-colors duration-150 group-focus-within/field:text-link group-has-aria-invalid/field:text-destructive',
  count:
    'text-[0.75rem] text-muted-foreground tabular-nums opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100',
  input:
    'relative mt-0.5 block w-full resize-none bg-transparent text-body outline-none! placeholder:text-muted-foreground/70',
  problem: 'mt-1.5 flex items-start gap-1.5 px-4 text-small text-destructive',
  problemIcon: 'mt-[0.2em] size-3.5 shrink-0',
} as const;
