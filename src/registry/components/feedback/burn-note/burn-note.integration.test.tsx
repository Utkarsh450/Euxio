import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { BurnNote } from './burn-note.component';
import { cleanOf } from './burn-note.engine';

const wait = async (time: number) =>
  act(async () => {
    await new Promise((done) => setTimeout(done, time));
  });

it('is final when it has burnt', async () => {
  const [onGone, onUndo] = [vi.fn<() => void>(), vi.fn<() => void>()];
  const { container } = render(
    <BurnNote duration={0.3} onGone={onGone} onUndo={onUndo}>
      Trip deleted
    </BurnNote>,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  await waitFor(() => expect(onGone).toHaveBeenCalledOnce());
  expect(container.firstChild).toHaveAttribute('inert');
  expect(onUndo).not.toHaveBeenCalled();
});

it('waits while it is read, and can be saved', async () => {
  const [onGone, onUndo] = [vi.fn<() => void>(), vi.fn<() => void>()];
  render(
    <BurnNote duration={0.4} onGone={onGone} onUndo={onUndo}>
      Trip deleted
    </BurnNote>,
  );
  const undo = screen.getByRole('button', { name: 'Undo' });
  fireEvent.focus(undo);
  await wait(700);
  expect(onGone).not.toHaveBeenCalled();
  fireEvent.click(undo);
  fireEvent.click(undo);
  expect(onUndo).toHaveBeenCalledOnce();
  expect(undo).toHaveTextContent('Saved');
  fireEvent.blur(undo);
  await wait(600);
  expect(onGone).not.toHaveBeenCalled();
});

it('leaves all of it clean at first, and nothing at the end', () => {
  expect(cleanOf(400, 0)).toBeGreaterThan(400);
  expect(cleanOf(400, 0.5)).toBeLessThan(260);
  expect(cleanOf(400, 1)).toBeLessThan(0);
});
