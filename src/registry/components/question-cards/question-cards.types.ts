import type { ComponentPropsWithRef } from 'react';

export interface QuestionOption {
  id: string;
  label: string;
  hint?: string;
}

export interface Question {
  id: string;
  title: string;
  options: readonly QuestionOption[];
  /** Lets people choose more than one. */
  multiple?: boolean;
}

/** The chosen option ids, by question id. */
export type Answers = Readonly<Record<string, readonly string[]>>;

export interface QuestionCardsProps extends Omit<
  ComponentPropsWithRef<'form'>,
  'children' | 'onSubmit'
> {
  label: string;
  questions: readonly Question[];
  /** Throw an error to show its message and let people try again. */
  onAnswer: (answers: Answers, options: { signal: AbortSignal }) => void | Promise<void>;
  submitLabel?: string;
  doneText?: string;
}
