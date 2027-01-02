import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { GuardButton } from './guard-button.component';

it('needs a long press, with a key as well', async () => {
  const onConfirm = vi.fn<() => void>();
  const { container } = render(<GuardButton holdFor={300} onConfirm={onConfirm} />);
  expect((await axe.run(container)).violations).toEqual([]);
  const button = screen.getByRole('button', { name: 'Hold: Delete' });
  fireEvent.keyDown(button, { key: ' ' });
  fireEvent.keyUp(button, { key: ' ' });
  await new Promise((done) => setTimeout(done, 500));
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.keyDown(button, { key: 'Enter' });
  await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce(), { timeout: 3000 });
  expect(await screen.findByRole('button', { name: 'Deleted' })).toBeInTheDocument();
  expect(onConfirm).toHaveBeenCalledOnce();
});

it('says what went wrong, and can be tried again', async () => {
  const onConfirm = vi.fn<() => Promise<void>>().mockRejectedValue(new Error('No connection'));
  render(<GuardButton holdFor={200} onConfirm={onConfirm} />);
  const button = screen.getByRole('button');
  fireEvent.pointerDown(button, { button: 0 });
  expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent(
    'No connection',
  );
  fireEvent.pointerUp(button);
  expect(button).toHaveAccessibleName('Hold: Delete');
  expect(button).toHaveAttribute('aria-disabled', 'false');
});
