import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { WeightWave } from './weight-wave.component';

it('is read as one text, and gives every letter its own place', async () => {
  const { container, rerender, unmount } = render(<WeightWave text="Hello big world" />);
  expect(screen.getByText('Hello big world')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-letter]')).toHaveLength(13);
  rerender(<WeightWave text="Bye" weights={[200, 900]} idle={false} />);
  expect(container.querySelectorAll('[data-letter]')).toHaveLength(3);
  expect(container.querySelector('span')).toHaveStyle({ '--weight-rest': '445' });
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
