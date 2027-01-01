/** One answer is open at a time. Choosing the open one closes it. */
export const toggleQuestion = (open: number | null, chosen: number) =>
  open === chosen ? null : chosen;
