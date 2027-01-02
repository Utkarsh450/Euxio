export const demoStageStyles = {
  /* The color of the page, so a card on it stands out in dark mode too. */
  root: 'relative h-full rounded-[14px] border border-border/60 bg-background',
  /* The page draws the frame. Demos can ask for more with `@2xl:` once there is room. */
  large: 'relative h-full rounded-[inherit]',
  container: '@container h-full rounded-[inherit]',
  /* Only for demos that never measure the pointer: a scaled box would mislead them. */
  /* Smaller by as much as it grows, so it never gets wider than the stage. */
  center: 'flex size-full items-center justify-center @2xl:size-[calc(100%/1.4)] @2xl:scale-140',
  top: 'flex size-full origin-top items-center justify-center @2xl:size-4/5 @2xl:scale-125 @2xl:items-start @2xl:self-start @2xl:pt-6',
  largeBar: 'absolute top-2 right-12',
  clipped: 'overflow-hidden',
  /* The demo sits in the exact middle. The buttons float in the corner. */
  stage: 'flex h-full items-center justify-center p-4',
  fill: 'h-full overflow-hidden rounded-[inherit]',
  bar: 'absolute top-2 right-2 flex',
  /* Looks 32 pixels small, but takes clicks on 44. */
  button: 'group/tool inline-flex size-11 cursor-pointer items-center justify-center rounded-full',
  face: 'inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition duration-200 group-hover/tool:bg-foreground group-hover/tool:text-background group-active/tool:scale-95 group-aria-expanded/tool:bg-foreground group-aria-expanded/tool:text-background',
  icon: 'size-3.5',
  playIcon: 'size-3 fill-current',
  settings:
    'absolute top-14 right-3 z-30 w-64 max-w-[calc(100%-1.5rem)] space-y-3 rounded-2xl border border-border bg-card p-4 text-sm text-card-foreground shadow-xl',
} as const;

export const demoSettingStyles = {
  row: 'flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5',
  label: 'mr-auto',
  noted: 'mr-auto flex min-w-0 flex-col',
  note: 'text-caption text-muted-foreground',
  /* The whole row is the slider: it fills up to where you are, and takes hold anywhere. */
  slider:
    'group/slider relative isolate flex min-h-11 cursor-ew-resize touch-pan-y items-center justify-between gap-4 overflow-hidden rounded-[14px] bg-foreground/6 px-3.5 select-none has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ring',
  fill: 'absolute inset-y-0 left-0 -z-1 bg-foreground/9 transition-colors duration-150 group-hover/slider:bg-foreground/13',
  grip: 'absolute top-1/2 right-1 h-4 w-0.75 -translate-y-1/2 rounded-full bg-foreground/45 transition-[height,background-color] duration-150 group-hover/slider:h-5 group-hover/slider:bg-foreground group-active/slider:h-6',
  range: 'absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y opacity-0',
  value: 'pointer-events-none font-medium tabular-nums',
  /* Many choices take a second line on a phone, instead of making the page wider. */
  options: 'flex max-w-full flex-wrap rounded-[10px] bg-foreground/6 p-0.5',
  option:
    'relative inline-flex min-h-8 cursor-pointer items-center rounded-[8px] px-1.5 sm:px-2.5 text-foreground/75 transition-colors duration-150 hover:text-foreground has-checked:bg-raised has-checked:font-medium has-checked:text-foreground has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-ring',
  dots: 'flex shrink-0 gap-0.5',
  dot: 'relative inline-flex size-7 cursor-pointer items-center justify-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-ring *:last:pointer-events-none *:last:size-4.5 *:last:rounded-full *:last:ring-1 *:last:ring-foreground/20 *:last:transition-[scale,box-shadow] *:last:duration-200 hover:*:last:scale-112 has-checked:*:last:scale-78 has-checked:*:last:ring-2 has-checked:*:last:ring-foreground has-checked:*:last:ring-offset-3 has-checked:*:last:ring-offset-background',
  radio: 'absolute inset-0 m-0 size-full cursor-pointer opacity-0',
  /* A switch. It is still a checkbox, so the keyboard and screen readers know it. */
  checkbox:
    'relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground transition-colors duration-200 before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-background before:transition-transform before:duration-200 checked:bg-foreground checked:before:translate-x-4',
  select:
    "min-h-9 min-w-0 cursor-pointer appearance-none rounded-[10px] bg-foreground/6 bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%20fill=%22none%22%20stroke=%22%23808086%22%20stroke-width=%221.8%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22%3E%3Cpath%20d=%22m4.5%206%203.5-3.5L11.5%206M4.5%2010l3.5%203.5L11.5%2010%22/%3E%3C/svg%3E')] bg-size-[14px] bg-position-[right_8px_center] bg-no-repeat pr-7 pl-3 font-medium transition-colors duration-150 hover:bg-foreground/10 [&>option]:bg-background",
} as const;
