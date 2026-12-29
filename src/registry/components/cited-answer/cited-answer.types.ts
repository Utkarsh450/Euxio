import type { ComponentPropsWithRef } from 'react';

export interface AnswerSource {
  title: string;
  /** Where it is from, for example "docs.stripe.com" or "Contract.pdf, page 4". */
  site: string;
  /** The words the answer is based on. */
  quote: string;
  href?: string;
}

export interface CitedAnswerProps extends Omit<ComponentPropsWithRef<'article'>, 'children'> {
  /** Plain text. `[1]` after a sentence points to the first source. An empty line starts a paragraph. */
  text: string;
  sources: readonly AnswerSource[];
}
