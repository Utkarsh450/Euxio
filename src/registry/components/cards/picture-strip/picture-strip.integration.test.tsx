import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PictureStrip } from './picture-strip.component';
import type { StripPicture } from './picture-strip.types';

const pictures = [
  { id: 'a', src: '/a.webp', title: 'Lake', note: 'Cold' },
  { id: 'b', src: '/b.webp', title: 'River' },
  { id: 'c', src: '/c.webp', title: 'Sea' },
];

it('opens the photo you focus, and gives you the one you press', async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn<(picture: StripPicture) => void>();
  const { container } = render(
    <PictureStrip label="Places" pictures={pictures} defaultOpen={1} onSelect={onSelect} />,
  );
  const river = screen.getByRole('button', { name: 'River' });
  expect(screen.getByRole('region', { name: 'Places' })).toBeVisible();
  expect(river).toHaveAttribute('aria-pressed', 'true');
  await user.tab();
  const lake = screen.getByRole('button', { name: /Lake/ });
  expect(lake).toHaveFocus();
  expect(lake).toHaveAttribute('aria-pressed', 'true');
  expect(river).toHaveAttribute('aria-pressed', 'false');
  await user.keyboard('{Enter}');
  expect(onSelect.mock.calls).toEqual([[pictures[0]]]);
  expect((await axe.run(container)).violations).toEqual([]);
});
