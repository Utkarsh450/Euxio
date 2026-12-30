export const authorCardStyles = {
  root: 'flex items-center gap-3',
  photo:
    'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-caption font-medium text-secondary-foreground ring-1 ring-foreground/10',
  name: 'text-small leading-5 font-medium',
  /* One line of text, but it takes clicks on 28 pixels. */
  role: 'group/role relative inline-flex items-center gap-1 text-small leading-5 text-muted-foreground transition-colors duration-200 before:absolute before:-inset-x-1 before:-inset-y-1 hover:text-foreground',
  arrow:
    'size-3.5 transition-transform duration-200 ease-out-soft motion-safe:group-hover/role:translate-x-0.5 motion-safe:group-hover/role:-translate-y-0.5',
} as const;
