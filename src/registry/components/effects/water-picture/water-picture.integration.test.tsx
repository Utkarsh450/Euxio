import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { WaterPicture } from './water-picture.component';

it('is a normal picture until the water is ready', async () => {
  const { container, rerender } = render(
    <WaterPicture src="/a.webp" alt="A lake" className="h-60" id="lake" />,
  );
  const picture = screen.getByRole('img', { name: 'A lake' });
  expect(picture).toHaveAttribute('src', '/a.webp');
  expect(picture).not.toHaveClass('opacity-0');
  expect(container.firstChild).toHaveAttribute('id', 'lake');
  rerender(<WaterPicture src="/b.webp" alt="A river" />);
  expect(screen.getByRole('img', { name: 'A river' })).toHaveAttribute('src', '/b.webp');
  expect((await axe.run(container)).violations).toEqual([]);
});
