import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeleteButton } from './delete-button.component';
import type { DeleteButtonProps } from './delete-button.types';

const button = () => screen.getByRole('button');

function show(props: Partial<DeleteButtonProps> = {}) {
  const calls = {
    onDelete: vi.fn<DeleteButtonProps['onDelete']>(),
    onUndo: vi.fn<() => void>(),
    onGone: vi.fn<() => void>(),
  };
  const view = render(<DeleteButton itemName="photo.jpg" undoTime={2} {...calls} {...props} />);
  return { ...calls, ...view };
}
const pass = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));

// Before the tests with a fake clock: stopping one also stops Motion's own clock.
describe('DeleteButton countdown', () => {
  it('is over when the time to undo is over', async () => {
    const { onGone, onUndo } = show({ undoTime: 0.2 });
    fireEvent.click(button());
    await waitFor(() => expect(onGone).toHaveBeenCalledOnce(), { timeout: 3000 });
    expect(button()).toBeDisabled();
    expect(onUndo).not.toHaveBeenCalled();
  });

  // With real time, so a busy computer gets some room.
  it('stops the clock while it has the focus', { timeout: 15_000 }, async () => {
    const { onGone } = show({ undoTime: 1.2 });
    fireEvent.click(button());
    await screen.findByRole('button', { name: /^Undo/ }, { timeout: 3000 });
    fireEvent.focus(button());
    await new Promise((resolve) => {
      setTimeout(resolve, 1700);
    });
    expect(onGone).not.toHaveBeenCalled();
    fireEvent.blur(button());
    await waitFor(() => expect(onGone).toHaveBeenCalledOnce(), { timeout: 3000 });
  });
});

describe('DeleteButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('deletes at once, then turns into an undo button', async () => {
    const { onDelete, onUndo } = show();
    fireEvent.click(button());
    expect(onDelete).toHaveBeenCalledOnce();
    expect(button()).toHaveAttribute('aria-busy', 'true');
    await pass(1000);
    expect(button()).toHaveAccessibleName('Undo deleting photo.jpg');
    expect(screen.getByRole('status')).toHaveTextContent('photo.jpg deleted');
    fireEvent.click(button());
    expect(onUndo).toHaveBeenCalledOnce();
    expect(button()).toHaveAccessibleName('Delete photo.jpg');
    expect(screen.getByRole('status')).toHaveTextContent('photo.jpg is back');
  });

  it('ignores more clicks while it is eating', async () => {
    const { onDelete, onUndo } = show();
    fireEvent.click(button());
    fireEvent.click(button());
    await pass(100);
    fireEvent.click(button());
    expect(onDelete).toHaveBeenCalledOnce();
    expect(onUndo).not.toHaveBeenCalled();
  });

  it('gives the label back when deleting fails, and can try again', async () => {
    const onDelete = vi
      .fn<DeleteButtonProps['onDelete']>()
      .mockRejectedValueOnce(new Error('No connection'));
    show({ onDelete });
    fireEvent.click(button());
    await pass(1000);
    expect(screen.getByRole('alert')).toHaveTextContent('No connection');
    expect(button()).toHaveAccessibleName('Delete photo.jpg');
    fireEvent.click(button());
    await pass(1000);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(button()).toHaveAccessibleName('Undo deleting photo.jpg');
  });

  it('has no automatic accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = show();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
