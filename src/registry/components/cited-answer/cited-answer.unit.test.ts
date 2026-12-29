import { expect, it } from 'vitest';
import { readAnswer } from './cited-answer.text';

it('gives a number to the sentence before it, and to no other', () => {
  expect(readAnswer('First. Second one. [1] Third.', 2)).toEqual([
    [
      { text: 'First. ', cites: [] },
      { text: 'Second one.', cites: [1] },
      { text: ' Third.', cites: [] },
    ],
  ]);
});

it('reads several numbers, and forgets invented ones', () => {
  expect(readAnswer('A claim. [1][3] [9]', 3)).toEqual([[{ text: 'A claim.', cites: [1, 3] }]]);
  expect(readAnswer('A claim. [9]', 3)).toEqual([[{ text: 'A claim.', cites: [] }]]);
});

it('keeps paragraphs, and loses no words', () => {
  const text = 'It costs $1.50 a day. [1] Fine\n\nMore, he said “no.” Yes, [2] and on';
  const answer = readAnswer(text, 2);
  expect(answer).toHaveLength(2);
  const words = answer.map((parts) => parts.map((part) => part.text).join('')).join(' ');
  expect(words).toBe('It costs $1.50 a day. Fine More, he said “no.” Yes, and on');
  expect(answer[1]?.find(({ cites }) => cites.length > 0)?.text).toBe('Yes,');
});

it('leaves the space before a sentence dark', () => {
  const [parts] = readAnswer('One. [1] Two. [2]', 2);
  expect(parts?.map(({ text }) => text)).toEqual(['One.', ' ', 'Two.']);
});

it('can be empty', () => {
  expect(readAnswer('', 0)).toEqual([]);
});
