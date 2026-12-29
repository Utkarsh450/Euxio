export const noticeDialogStyles = {
  dialog:
    'm-auto w-[min(calc(100%-32px),400px)] rounded-panel border border-border bg-card p-7 text-card-foreground shadow-2xl backdrop:bg-black/50',
  title: 'text-[1.375rem] leading-tight font-semibold tracking-tight',
  message: 'mt-2.5 text-pretty text-muted-foreground',
  close:
    'hover-lift mt-6 min-h-11 w-full cursor-pointer rounded-full bg-foreground px-5 font-medium text-background',
} as const;
