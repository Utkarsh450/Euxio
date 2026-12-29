import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { SandText } from './sand-text.component';

it('keeps the real text, and shows it where nothing can be drawn', async () => {
  const { container, rerender, unmount } = render(
    <h1>
      <SandText text="Hello" className="text-6xl" />
    </h1>,
  );
  expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument();
  expect(screen.getByText('Hello')).not.toHaveClass('opacity-0');
  rerender(
    <h1>
      <SandText text="Goodbye" colors={['red', 'blue']} />
    </h1>,
  );
  expect(screen.getByRole('heading', { name: 'Goodbye' })).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
