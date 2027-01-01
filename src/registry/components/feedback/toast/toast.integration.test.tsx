import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ToastStack } from './toast-stack.component';
import { useToasts } from './toast.hook';
import type { ToastMessage } from './toast.types';

function Example({ initial }: { initial: readonly ToastMessage[] }) {
  const { toasts, dismiss, update } = useToasts(initial);
  return (
    <>
      <ToastStack toasts={toasts} onDismiss={dismiss} />
      <button type="button" onClick={() => update('a', { tone: 'success', title: 'Uploaded' })}>
        Finish
      </button>
    </>
  );
}

describe('ToastStack', () => {
  // Real timers: faking them would also freeze animations in the tests that follow.
  it('closes by itself, but waits while someone points at it', async () => {
    const onDismiss = vi.fn<(id: string) => void>();
    render(
      <ToastStack toasts={[{ id: 'a', title: 'Saved', duration: 100 }]} onDismiss={onDismiss} />,
    );
    const stack = screen.getByRole('list');
    fireEvent.pointerEnter(stack.parentElement ?? stack, { pointerType: 'mouse' });
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.pointerLeave(stack.parentElement ?? stack);
    await waitFor(() => expect(onDismiss).toHaveBeenCalledExactlyOnceWith('a'));
  });

  it('runs its action once and closes', async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Example initial={[{ id: 'a', title: 'Deleted', action: { label: 'Undo', onClick } }]} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText('Deleted')).not.toBeInTheDocument());
  });

  it('turns loading into success in place', async () => {
    render(<Example initial={[{ id: 'a', title: 'Uploading', tone: 'loading' }]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByRole('status')).toHaveTextContent('Uploaded');
    expect(screen.queryByText('Uploading')).not.toBeInTheDocument();
  });

  it('keeps the keyboard in the stack after closing one', async () => {
    render(
      <Example
        initial={[
          { id: 'a', title: 'First' },
          { id: 'b', title: 'Second' },
        ]}
      />,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close: Second' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByText('Second')).not.toBeInTheDocument());
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close: First' })).toHaveFocus();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example initial={[{ id: 'a', title: 'Oops', tone: 'error' }]} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
