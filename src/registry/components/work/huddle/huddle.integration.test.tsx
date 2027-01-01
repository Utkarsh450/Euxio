import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { Huddle } from './huddle.component';
import type { HuddleProps } from './huddle.types';

const people = [
  { id: 'mina', name: 'Mina' },
  { id: 'theo', name: 'Theo' },
];
const setup = (props: Partial<HuddleProps> = {}) =>
  render(<Huddle people={people} you={{ id: 'you', name: 'You' }} {...props} />);
const room = () => within(screen.getByRole('list', { name: 'In the room' }));
const nothing = () => {};
const join = () => userEvent.click(screen.getByRole('button', { name: 'Join huddle' }));

describe('Huddle', () => {
  it('joins, keeps the focus, and leaves again', async () => {
    const onLeave = vi.fn<() => void>();
    setup({ onLeave });
    expect(room().queryByText('You')).toBeNull();
    await join();
    expect(await room().findByText('You')).toBeInTheDocument();
    const leave = screen.getByRole('button', { name: 'Leave' });
    expect(leave).toHaveFocus();
    await userEvent.click(leave);
    expect(onLeave).toHaveBeenCalledOnce();
    await waitFor(() => expect(room().queryByText('You')).toBeNull());
    // The button leaves after its closing animation.
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Mute' })).toBeNull(), {
      timeout: 3000,
    });
  });

  it('explains a failed connection and can try again', async () => {
    const onJoin = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('No connection'))
      .mockResolvedValue();
    setup({ onJoin });
    await join();
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
    await join();
    expect(await screen.findByRole('button', { name: 'Leave' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('cancels when pressed again while joining', async () => {
    let finish = nothing;
    let cancelled = false;
    setup({
      onJoin: ({ signal }) =>
        new Promise((resolve) => {
          signal.addEventListener('abort', () => {
            cancelled = true;
          });
          finish = resolve;
        }),
    });
    await join();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel joining' }));
    expect(cancelled).toBe(true);
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Join huddle' })).toBeVisible();
  });

  it('mutes you, and never shows you talking while muted', async () => {
    const onMutedChange = vi.fn<(muted: boolean) => void>();
    setup({ onMutedChange, speaking: ['theo'] });
    await join();
    const mute = await screen.findByRole('button', { name: 'Mute' });
    await userEvent.click(mute);
    expect(mute).toHaveAttribute('aria-pressed', 'true');
    expect(room().getByText('You')).toHaveTextContent('You, muted');
    expect(screen.getByText('Theo speaking')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(onMutedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('offers more options and gives the focus back', async () => {
    const onSelect = vi.fn<() => void>();
    setup({ options: [{ id: 'hand', label: 'Raise hand', onSelect }] });
    await join();
    const more = await screen.findByRole('button', { name: 'More options' });
    await userEvent.click(more);
    expect(screen.getByRole('button', { name: 'Raise hand' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(more).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Raise hand' })).toBeNull());
    await userEvent.click(more);
    await userEvent.click(screen.getByRole('button', { name: 'Raise hand' }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(more).toHaveFocus();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup({ options: [{ id: 'a', label: 'A', onSelect: () => {} }] });
    await join();
    await screen.findByRole('button', { name: 'Mute' });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
