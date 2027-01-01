import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { PictureTrail } from './picture-trail.component';

it('shows your headline, and hides its photos from screen readers', async () => {
  const { container, rerender } = render(
    <PictureTrail pictures={['/a.webp', '/b.webp']} id="hero">
      <h1>Hello</h1>
    </PictureTrail>,
  );
  expect(container.firstChild).toHaveAttribute('id', 'hero');
  expect(screen.getByRole('heading', { name: 'Hello' })).toBeVisible();
  expect(screen.queryByRole('img')).toBeNull();
  expect(container.querySelectorAll('[data-trail]').length).toBeGreaterThan(2);
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<PictureTrail pictures={[]} />);
  expect(container.querySelectorAll('[data-trail]')).toHaveLength(0);
});
