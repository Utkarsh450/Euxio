import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { Lightbox } from './lightbox.component';

// What happens once it is open is tested in Chrome, because this page has no real dialogs.
it('is a list of photos that each say they open something', async () => {
  const { container } = render(
    <Lightbox
      aria-label="Trip"
      pictures={[
        { id: 'a', src: '/a.webp', alt: 'Lake' },
        { id: 'b', src: '/b.webp', alt: 'River' },
      ]}
    />,
  );
  expect(screen.getByRole('list', { name: 'Trip' })).toBeVisible();
  const lake = screen.getByRole('button', { name: 'Lake' });
  expect(lake).toHaveAttribute('aria-haspopup', 'dialog');
  expect((await axe.run(container)).violations).toEqual([]);
});
