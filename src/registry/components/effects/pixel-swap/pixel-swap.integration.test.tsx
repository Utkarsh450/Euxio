import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PixelSwap } from './pixel-swap.component';

const faces = { front: <span>Before</span>, back: <span>After</span>, duration: 0.1 };

it('changes with the keyboard, and back again', async () => {
  const onClick = vi.fn<() => void>();
  const { container } = render(<PixelSwap {...faces} onClick={onClick} />);
  const card = screen.getByRole('button');
  expect(screen.getByText('After').parentElement).toHaveClass('invisible');
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  expect(card).toHaveAttribute('aria-pressed', 'true');
  await waitFor(() => expect(screen.getByText('Before').parentElement).toHaveClass('invisible'));
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(screen.getByText('After').parentElement).toHaveClass('invisible'));
  expect(onClick).toHaveBeenCalledTimes(2);
  expect((await axe.run(container)).violations).toEqual([]);
});

it('ends where the last change wanted it, however fast you are', async () => {
  render(<PixelSwap {...faces} />);
  const card = screen.getByRole('button');
  await userEvent.hover(card);
  await userEvent.unhover(card);
  await userEvent.hover(card);
  await waitFor(() => expect(screen.getByText('Before').parentElement).toHaveClass('invisible'));
  await userEvent.unhover(card);
  await waitFor(() => expect(screen.getByText('After').parentElement).toHaveClass('invisible'));
  expect(card).toHaveAttribute('aria-pressed', 'false');
});

it('stops quietly when it leaves the page halfway', async () => {
  const { unmount } = render(<PixelSwap {...faces} />);
  await userEvent.hover(screen.getByRole('button'));
  expect(unmount).not.toThrow();
});
