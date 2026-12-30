import { render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { SplitFlap } from './split-flap.component';

it('tells screen readers the text at once, and flips to it for the others', async () => {
  const { container, rerender } = render(<SplitFlap lines={['OSLO']} pace={0.01} />);
  expect(screen.getByText('OSLO')).toHaveClass('sr-only');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<SplitFlap lines={['ROME']} pace={0.01} />);
  expect(screen.getByText('ROME')).toHaveClass('sr-only');
  const upper = () =>
    [...container.querySelectorAll('[aria-hidden] > span')].map(
      (cell) => cell.firstElementChild?.textContent,
    );
  await waitFor(() => expect(upper().join('')).toBe('ROME'), { timeout: 3000 });
});
