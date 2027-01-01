import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { expect, it } from 'vitest';
import { LetterPit } from './letter-pit.component';
import type { LetterPitActions } from './letter-pit.types';

it('is read as one text, with a tile for every letter', async () => {
  const actions = createRef<LetterPitActions>();
  const { container, rerender, unmount } = render(
    <LetterPit text="Hi you" id="pit" actionsRef={actions} />,
  );
  expect(screen.getByText('Hi you')).toBeInTheDocument();
  expect(container.firstChild).toHaveAttribute('id', 'pit');
  const tiles = () => container.querySelectorAll('[data-tile]');
  expect(tiles()).toHaveLength(5);
  expect(() => actions.current?.shake()).not.toThrow();
  rerender(<LetterPit text="Bye" colors={[{ fill: 'red', text: 'white' }]} />);
  expect(tiles()).toHaveLength(3);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
