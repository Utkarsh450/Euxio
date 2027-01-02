import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { CubeGallery } from './cube-gallery.component';

const pictures = [
  { src: '/a.jpg', alt: 'A bay', title: 'Bay' },
  { src: '/b.jpg', alt: 'A lake' },
];

it('goes on, back, and around, and says what it shows', async () => {
  const onIndexChange = vi.fn<(index: number) => void>();
  const { container } = render(<CubeGallery pictures={pictures} onIndexChange={onIndexChange} />);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(screen.getByText('Bay')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'A bay. Show the next picture' }));
  expect(screen.getByRole('status')).toHaveTextContent('A lake');
  fireEvent.click(screen.getByRole('button', { name: 'Next picture' }));
  fireEvent.click(screen.getByRole('button', { name: 'Previous picture' }));
  expect(onIndexChange.mock.calls).toEqual([[1], [0], [1]]);
});
