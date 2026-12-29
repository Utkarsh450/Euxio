export const themePickerStyles = {
  root: 'group hover-pop inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-muted hover:bg-secondary',
  sun: 'size-5 transition-transform duration-500 ease-spring motion-safe:group-hover:rotate-90 dark:hidden',
  moon: 'hidden size-5 transition-transform duration-300 ease-spring motion-safe:group-hover:-rotate-20 dark:block',
} as const;
