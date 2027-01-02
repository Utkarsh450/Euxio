import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { DialMenu } from './dial-menu.component';

const items = ['Copy', 'Share', 'Lock', 'Delete'].map((label) => ({
  id: label.toLowerCase(),
  label,
  icon: label.charAt(0),
}));

it('turns to what is pressed, and the middle runs it', async () => {
  const onSelect = vi.fn<(id: string) => void>();
  const { container } = render(<DialMenu items={items} onSelect={onSelect} />);
  expect((await axe.run(container)).violations).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: /^Run: ?Copy/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Lock' }));
  const run = await screen.findByRole('button', { name: /^Run: ?Lock/ }, { timeout: 3000 });
  fireEvent.click(run);
  expect(onSelect.mock.calls).toEqual([['copy'], ['lock']]);
  expect(screen.getByRole('status')).toHaveTextContent('Done');
});

it('follows the arrow keys', async () => {
  render(<DialMenu items={items} onSelect={() => undefined} />);
  const copy = screen.getByRole('button', { name: 'Copy' });
  copy.focus();
  fireEvent.keyDown(copy, { key: 'ArrowLeft' });
  await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus());
  await screen.findByRole('button', { name: /^Run: ?Delete/ }, { timeout: 3000 });
});
