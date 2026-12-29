import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ShatterPicture } from './shatter-picture.component';

it('is a button named after its picture', async () => {
  const { container, rerender, unmount } = render(
    <ShatterPicture src="/a.webp" alt="A garden" className="h-60" id="glass" />,
  );
  const button = screen.getByRole('button', { name: 'A garden' });
  expect(button).toHaveClass('h-60');
  expect(button).toHaveAttribute('id', 'glass');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<ShatterPicture src="/b.webp" alt="A street" mend={0} force={2} radius={0} />);
  expect(screen.getByRole('img', { name: 'A street' })).toHaveAttribute('src', '/b.webp');
  expect(unmount).not.toThrow();
});
