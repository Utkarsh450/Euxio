import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { EchoText } from './echo-text.component';

it('is read once, with an echo for every color', async () => {
  const { container, rerender, unmount } = render(<EchoText text="Hello" id="title" />);
  const echoes = () => container.querySelectorAll('[data-echo]');
  expect(echoes()).toHaveLength(6);
  for (const echo of echoes()) expect(echo).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getAllByText('Hello')).toHaveLength(7);
  expect(container.firstChild).toHaveAttribute('id', 'title');
  rerender(<EchoText text="Bye" colors={['red', 'blue']} idle={false} />);
  expect(echoes()).toHaveLength(2);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
