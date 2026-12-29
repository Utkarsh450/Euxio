import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { NeonText } from './neon-text.component';

it('is read as one text, and switches a letter off and on', async () => {
  const pressed = vi.fn<() => void>();
  const { container, unmount } = render(
    <NeonText text="Open late" id="sign" onPointerDown={pressed} />,
  );
  expect(screen.getByText('Open late')).toBeInTheDocument();
  expect(container.firstChild).toHaveAttribute('id', 'sign');
  const letters = [...container.querySelectorAll('[data-neon]')];
  expect(letters).toHaveLength(8);
  const [first, second] = letters;
  if (!first || !second) throw new Error('no letters');
  fireEvent.pointerDown(first, { button: 0 });
  expect(first).toHaveAttribute('data-neon', 'off');
  expect(first).toHaveStyle({ '--light': '0' });
  expect(second).toHaveAttribute('data-neon', 'on');
  fireEvent.pointerDown(first, { button: 0 });
  expect(first).toHaveAttribute('data-neon', 'on');
  expect(pressed).toHaveBeenCalledTimes(2);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
