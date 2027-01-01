import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AnnouncementBar } from './announcement-bar.component';

const messages = [
  { id: 'a', text: 'Rye is back', link: { label: 'See it', href: '#rye' } },
  { id: 'b', text: 'Closed on Monday' },
];
const shown = () => document.querySelector('[aria-live]')?.textContent;

it('changes by itself, and stops for good once the arrows are used', async () => {
  const user = userEvent.setup();
  render(<AnnouncementBar messages={messages} every={1.2} />);
  expect(shown()).toBe('Rye is backSee it');
  await waitFor(() => expect(shown()).toBe('Closed on Monday'), { timeout: 4000, interval: 10 });
  await user.click(screen.getByRole('button', { name: 'Previous message' }));
  await user.unhover(screen.getByRole('button', { name: 'Previous message' }));
  act(() => screen.getByRole('button', { name: 'Previous message' }).blur());
  expect(document.querySelector('[aria-live]')).toHaveAttribute('aria-live', 'polite');
  await waitFor(() => expect(shown()).toBe('Rye is backSee it'));
  await new Promise((resolve) => setTimeout(resolve, 1600));
  expect(shown()).toBe('Rye is backSee it');
});

it('waits while someone reads it', async () => {
  render(<AnnouncementBar messages={messages} every={0.2} />);
  await userEvent.hover(screen.getByRole('button', { name: 'Close' }));
  const now = shown();
  await new Promise((resolve) => setTimeout(resolve, 700));
  expect(shown()).toContain(now);
});

it('folds away when closed', async () => {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  const { container } = render(
    <AnnouncementBar messages={messages.slice(0, 1)} onOpenChange={onOpenChange} />,
  );
  expect(screen.queryByRole('button', { name: 'Next message' })).toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  await waitFor(() => expect(screen.queryByRole('region')).toBeNull());
});
