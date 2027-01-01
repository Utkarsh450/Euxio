import type { Answers, Question } from './question-cards.types';

/** A second click takes an answer back. Without `multiple` a new answer replaces the old one. */
export function pick(answers: Answers, question: Question, optionId: string): Answers {
  const chosen = answers[question.id] ?? [];
  const rest = chosen.filter((id) => id !== optionId);
  const added = question.multiple ? [...rest, optionId] : [optionId];
  return { ...answers, [question.id]: rest.length < chosen.length ? rest : added };
}

export const isAnswered = (answers: Answers, question: Question | undefined) =>
  question !== undefined && (answers[question.id]?.length ?? 0) > 0;

/** The option for a number key, or undefined for any other key. */
export function optionForKey(key: string, question: Question | undefined): string | undefined {
  return /^[1-9]$/.test(key) ? question?.options[Number(key) - 1]?.id : undefined;
}

/** Questions open one after another. Answered ones can be opened again. */
export function canOpen(index: number, answers: Answers, questions: readonly Question[]): boolean {
  return questions.slice(0, index).every((question) => isAnswered(answers, question));
}
