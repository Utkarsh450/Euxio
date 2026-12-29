import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { expect, it, vi } from 'vitest';
import { useDismiss } from './dismiss.hook';

function Example({ open, onDismiss }: { open: boolean; onDismiss: (reason: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  useDismiss(open, root, onDismiss);
  return (
    <main tabIndex={-1}>
      <div ref={root}>
        <button type="button">Inside</button>
        <p>Plain text</p>
      </div>
      <p>Elsewhere</p>
      <button type="button">Outside</button>
    </main>
  );
}

it('reports Escape, outside clicks and focus leaving, but only while open', async () => {
  const onDismiss = vi.fn<(reason: string) => void>();
  const { rerender } = render(<Example open onDismiss={onDismiss} />);
  await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
  // This focuses <main>, because plain text cannot take the focus.
  await userEvent.click(screen.getByText('Plain text'));
  expect(screen.getByRole('main')).toHaveFocus();
  expect(onDismiss).not.toHaveBeenCalled();
  await userEvent.keyboard('{Escape}');
  expect(onDismiss).toHaveBeenLastCalledWith('escape');
  await userEvent.click(screen.getByText('Elsewhere'));
  expect(onDismiss).toHaveBeenLastCalledWith('outside');
  onDismiss.mockClear();
  screen.getByRole('button', { name: 'Outside' }).focus();
  expect(onDismiss).toHaveBeenCalledWith('outside');

  onDismiss.mockClear();
  rerender(<Example open={false} onDismiss={onDismiss} />);
  await userEvent.keyboard('{Escape}');
  expect(onDismiss).not.toHaveBeenCalled();
});
