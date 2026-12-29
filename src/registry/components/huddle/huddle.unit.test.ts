import { describe, expect, it } from 'vitest';
import { firstLetter, seatPeople, speakingText } from './huddle.people';

const people = ['Mina', 'Theo', 'Aiko', 'Ravi', 'Lena'].map((name) => ({ id: name, name }));

describe('seatPeople', () => {
  it.each([
    [0, false, 0, 0],
    [3, true, 3, 0],
    [4, false, 4, 0],
    [4, true, 2, 2],
    [5, false, 3, 2],
  ])('seats %i people (you joined: %s)', (count, joined, seated, others) => {
    const result = seatPeople(people.slice(0, count), joined);
    expect([result.seated.length, result.others]).toEqual([seated, others]);
    expect(result.seated.length + result.others).toBe(count);
  });
});

it('names whoever is talking', () => {
  expect(speakingText(people, [])).toBe('');
  expect(speakingText(people, ['Mina', 'gone'])).toBe('Mina speaking');
  expect(speakingText(people, ['Mina', 'Theo'])).toBe('Mina and Theo speaking');
});

it('uses the first letter, also for emoji and empty names', () => {
  expect([firstLetter(' mina'), firstLetter('🦊 Fox'), firstLetter('')]).toEqual(['M', '🦊', '']);
});
