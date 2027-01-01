import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PeelSticker } from './peel-sticker.component';

it('comes off with the keyboard, and only then its secret can be reached', async () => {
  const user = userEvent.setup();
  const onPeel = vi.fn<() => void>();
  const { container } = render(
    <PeelSticker label="Peel off" under={<button type="button">Copy code</button>} onPeel={onPeel}>
      20% off
    </PeelSticker>,
  );
  expect(screen.getByText('Copy code').closest('[inert]')).not.toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
  // The test page does not know `inert`, so Tab would go inside.
  act(() => screen.getByRole('button', { name: 'Peel off' }).focus());
  await user.keyboard('{Enter}');
  await waitFor(() => expect(onPeel).toHaveBeenCalledTimes(1), { timeout: 3000 });
  expect(screen.queryByRole('button', { name: 'Peel off' })).toBeNull();
  expect(screen.getByText('Copy code').closest('[inert]')).toBeNull();
  // The focus is not lost with the button.
  await user.tab();
  expect(screen.getByRole('button', { name: 'Copy code' })).toHaveFocus();
});
