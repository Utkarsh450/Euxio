export const codeBlockStyles = {
  root: 'relative overflow-hidden rounded-[20px] bg-background',
  scroll: 'overflow-x-auto overscroll-x-contain -outline-offset-3!',
  /* Ends in the middle of a line, so it is clear that more follows. */
  folded: 'max-h-[41rem] overflow-y-hidden',
  pre: 'w-max min-w-full py-4 pr-6 font-mono text-[0.8125rem] leading-[1.35rem] [counter-reset:line] [tab-size:2]',
  /* The numbers are drawn by the style, so they are never selected or copied. */
  line: 'block min-h-[1.35rem] pl-14 [counter-increment:line] before:absolute before:left-0 before:w-10 before:text-right before:text-[light-dark(#8a8a90,#77777e)] before:content-[counter(line)]',
  more: 'absolute inset-x-0 bottom-0 flex justify-center bg-linear-to-t from-background from-30% to-transparent pt-20 pb-4',
  moreButton:
    'min-h-11 cursor-pointer rounded-full bg-foreground px-5 text-small font-medium text-background transition-opacity duration-150 hover:opacity-90',
} as const;

export const tokenStyles = {
  plain: undefined,
  keyword: 'text-[light-dark(#9333c4,#c678dd)]',
  tag: 'text-[light-dark(#9333c4,#c678dd)]',
  call: 'text-[light-dark(#9333c4,#c678dd)]',
  property: 'text-[light-dark(#7b4a97,#d9b3ea)] italic',
  string: 'text-[light-dark(#5f5a68,#b9b4c2)]',
  number: 'text-[light-dark(#7b4a97,#d9b3ea)]',
  comment: 'text-[light-dark(#6b6b72,#8c8c94)] italic',
  mark: 'text-[light-dark(#6b6b72,#9a9aa2)]',
} as const;
