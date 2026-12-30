import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { BlackHole } from './black-hole.component';

it('shows its pictures one after the other, also without the effect', async () => {
  const user = userEvent.setup();
  const { container } = render(
    <BlackHole
      label="Next view"
      className="h-60"
      pictures={[
        { src: '/a.webp', alt: 'A lake' },
        { src: '/b.webp', alt: 'A river' },
      ]}
    />,
  );
  expect(container.firstChild).toHaveClass('h-60');
  await user.click(screen.getByRole('button', { name: 'Next view' }));
  expect(screen.getByRole('img', { name: 'A river' })).toHaveAttribute('src', '/b.webp');
  expect((await axe.run(container)).violations).toEqual([]);
});
