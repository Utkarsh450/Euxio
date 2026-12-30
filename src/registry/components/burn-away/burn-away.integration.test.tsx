import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { BurnAway } from './burn-away.component';

const pictures = [
  { src: '/a.webp', alt: 'A lake' },
  { src: '/b.webp', alt: 'A river' },
];

it('changes the picture without fire when the graphics card cannot draw it', async () => {
  const user = userEvent.setup();
  const onTurn = vi.fn<(index: number) => void>();
  const { container } = render(
    <BurnAway pictures={pictures} label="Next view" onTurn={onTurn} id="wall" className="h-60" />,
  );
  expect(container.firstChild).toHaveAttribute('id', 'wall');
  expect(container.firstChild).toHaveClass('h-60');
  expect(screen.getByRole('img')).toHaveAccessibleName('A lake');
  await user.click(screen.getByRole('button', { name: 'Next view' }));
  expect(screen.getByRole('img')).toHaveAccessibleName('A river');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('img')).toHaveAccessibleName('A lake');
  expect(onTurn.mock.calls).toEqual([[1], [0]]);
  expect((await axe.run(container)).violations).toEqual([]);
});

it('is no button when there is nothing to change to', () => {
  const { container, rerender } = render(<BurnAway pictures={pictures.slice(0, 1)} />);
  expect(screen.getByRole('img', { name: 'A lake' })).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
  rerender(<BurnAway pictures={[]} />);
  expect(container).toBeEmptyDOMElement();
});
