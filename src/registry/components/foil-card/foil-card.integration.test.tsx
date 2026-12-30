import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { FoilCard } from './foil-card.component';
import { leanAt } from './foil-card.foils';

it('keeps your content and your attributes', async () => {
  const { container } = render(
    <FoilCard foil="gold" pattern="rays" className="w-60" id="member">
      Mina Park
    </FoilCard>,
  );
  expect(screen.getByText('Mina Park')).toBeVisible();
  expect(container.firstChild).toHaveAttribute('id', 'member');
  expect(container.firstChild).toHaveClass('w-60');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('leans toward the light, and lies flat in the middle', () => {
  expect(leanAt(1, 0, 10)).toEqual({ rotateX: 10, rotateY: 10 });
  expect(leanAt(0.5, 0.5, 10)).toEqual({ rotateX: 0, rotateY: 0 });
});
