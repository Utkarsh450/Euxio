import { expect, it } from 'vitest';
import { progressOf } from './todo-widget.logic';

it('counts what is left', () => {
  const items = [true, false, false, true].map((done, index) => ({
    id: String(index),
    label: '',
    done,
  }));
  expect(progressOf(items)).toEqual({ left: 2, part: 0.5 });
  expect(progressOf([])).toEqual({ left: 0, part: 0 });
});
