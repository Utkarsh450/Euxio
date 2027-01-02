import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { FuseButton } from './fuse-button.component';

const wait = async (time: number) =>
  act(async () => {
    await new Promise((done) => setTimeout(done, time));
  });

it('runs only when it was held to the end', async () => {
  const onConfirm = vi.fn<() => void>();
  const { container } = render(
    <FuseButton
      label="Hold to delete"
      successLabel="Deleted"
      holdFor={250}
      onConfirm={onConfirm}
    />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  const button = screen.getByRole('button');
  fireEvent.pointerDown(button);
  expect(button).toHaveTextContent('Keep holding');
  await wait(90);
  fireEvent.pointerUp(button);
  await wait(400);
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.pointerDown(button);
  await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  expect(await screen.findByRole('status')).toHaveTextContent('Deleted');
});

it('works with a key, and with the single press of a screen reader', async () => {
  const onConfirm = vi.fn<() => void>();
  const { rerender } = render(<FuseButton holdFor={120} resetAfter={20} onConfirm={onConfirm} />);
  fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
  await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  rerender(<FuseButton key="new" holdFor={120} onConfirm={onConfirm} />);
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(2));
});

it('says what went wrong, and can be tried again', async () => {
  const onConfirm = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error('No connection'));
  render(<FuseButton holdFor={60} onConfirm={onConfirm} />);
  const button = screen.getByRole('button');
  fireEvent.pointerDown(button);
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
  fireEvent.pointerUp(button);
  fireEvent.pointerDown(button);
  await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(2));
});
