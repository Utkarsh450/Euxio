import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { BlindsPicture } from './blinds-picture.component';

it('is a button named after its picture', async () => {
  const { container, rerender, unmount } = render(
    <BlindsPicture front="/a.webp" back="/b.webp" alt="A garden" className="h-60" id="blinds" />,
  );
  const button = screen.getByRole('button', { name: 'A garden', pressed: false });
  expect(button).toHaveClass('h-60');
  expect(button).toHaveAttribute('id', 'blinds');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(
    <BlindsPicture
      front="/c.webp"
      back="/b.webp"
      alt="A street"
      slats={5}
      direction="horizontal"
    />,
  );
  expect(screen.getByRole('img', { name: 'A street' })).toHaveAttribute('src', '/c.webp');
  expect(unmount).not.toThrow();
});
