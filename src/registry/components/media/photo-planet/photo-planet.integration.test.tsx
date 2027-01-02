import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PhotoPlanet } from './photo-planet.component';

const pictures = ['A bay', 'A lake', 'A road'].map((alt) => ({ src: '/a.jpg', alt }));

it('can be used with the buttons and with Escape', async () => {
  const onPick = vi.fn<(index: number | null) => void>();
  const { container } = render(<PhotoPlanet pictures={pictures} onPick={onPick} />);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(screen.queryByRole('button', { name: 'Put it back' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Next picture' }));
  expect(screen.getByRole('status')).toHaveTextContent('A bay');
  fireEvent.click(screen.getByRole('button', { name: 'Previous picture' }));
  expect(screen.getByRole('status')).toHaveTextContent('A road');
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  expect(onPick.mock.calls).toEqual([[0], [2], [null]]);
});
