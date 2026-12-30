import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { TurningPicture } from './turning-picture.component';

const pictures = [
  { src: '/a.webp', alt: 'A lake' },
  { src: '/b.webp', alt: 'A river' },
];
const shared = {
  fragment: '',
  values: {},
  leaves: 1,
  speed: 1,
  colors: ['#fff', '#888', '#000'],
} as const;

it('changes the picture without an effect when the graphics card cannot draw it', async () => {
  const user = userEvent.setup();
  const onTurn = vi.fn<(index: number) => void>();
  const { container } = render(
    <TurningPicture {...shared} pictures={pictures} arrives={0} onTurn={onTurn} id="wall" />,
  );
  expect(container.firstChild).toHaveAttribute('id', 'wall');
  expect(screen.getByRole('img')).toHaveAccessibleName('A lake');
  await user.click(screen.getByRole('button', { name: 'Next picture' }));
  expect(screen.getByRole('img')).toHaveAccessibleName('A river');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('img')).toHaveAccessibleName('A lake');
  expect(onTurn.mock.calls).toEqual([[1], [0]]);
  expect((await axe.run(container)).violations).toEqual([]);
});

it('is no button when there is nothing to change to', () => {
  const { container, rerender } = render(
    <TurningPicture {...shared} pictures={pictures.slice(0, 1)} arrives={1} />,
  );
  expect(screen.getByRole('img', { name: 'A lake' })).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
  rerender(<TurningPicture {...shared} pictures={[]} arrives={1} />);
  expect(container).toBeEmptyDOMElement();
});
