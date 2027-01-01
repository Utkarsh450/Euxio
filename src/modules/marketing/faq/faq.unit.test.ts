import { expect, it } from 'vitest';
import { questions } from './faq.content';
import { toggleQuestion } from './faq.toggle';

it('opens one question at a time, and closes the open one', () => {
  expect(toggleQuestion(null, 2)).toBe(2);
  expect(toggleQuestion(0, 2)).toBe(2);
  expect(toggleQuestion(2, 2)).toBeNull();
});

it('asks every question once', () => {
  expect(new Set(questions.map(({ question }) => question)).size).toBe(questions.length);
});
