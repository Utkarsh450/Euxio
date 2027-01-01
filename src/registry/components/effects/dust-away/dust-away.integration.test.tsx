import { render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { beforeAll, expect, it, vi } from 'vitest';
import { DustAway } from './dust-away.component';

// jsdom lays nothing out, so words have no boxes.
beforeAll(() => {
  Object.defineProperty(Range.prototype, 'getClientRects', { value: () => [], configurable: true });
});

it('goes, says so, and comes back', async () => {
  const onGone = vi.fn<() => void>();
  const thing = <button type="button">Plan</button>;
  const { container, rerender } = render(
    <DustAway gone={false} onGone={onGone} className="w-40">
      {thing}
    </DustAway>,
  );
  expect(container.firstChild).toHaveClass('w-40');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(
    <DustAway gone onGone={onGone}>
      {thing}
    </DustAway>,
  );
  // At once it is out of reach, long before the last grain is gone.
  expect(screen.getByText('Plan').parentElement).toHaveAttribute('inert');
  await waitFor(() => expect(onGone).toHaveBeenCalledOnce(), { timeout: 4000 });
  expect(screen.getByText('Plan')).not.toBeVisible();
  rerender(<DustAway gone={false}>{thing}</DustAway>);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Plan' })).toBeVisible(), {
    timeout: 4000,
  });
});
