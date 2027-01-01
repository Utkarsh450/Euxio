type Check =
  | { type: 'save'; value: string }
  | { type: 'unchanged' }
  | { type: 'invalid'; message: string };

/** Decides what pressing Save should do. Spaces at the ends do not count as a change. */
export function checkDraft(
  draft: string,
  saved: string,
  validate?: (value: string) => string | undefined,
): Check {
  const value = draft.trim();
  if (value === saved) return { type: 'unchanged' };
  const message = validate?.(value);
  return message ? { type: 'invalid', message } : { type: 'save', value };
}
