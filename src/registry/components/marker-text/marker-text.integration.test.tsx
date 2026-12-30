import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { MarkerText } from './marker-text.component';

it('keeps the words as text, and hides the drawing from screen readers', async () => {
  const { container } = render(
    <p>
      Ship it in <MarkerText look="circle">an afternoon</MarkerText>
    </p>,
  );
  expect(container).toHaveTextContent('Ship it in an afternoon');
  expect(screen.getByText('an afternoon')).toBeVisible();
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect((await axe.run(container)).violations).toEqual([]);
});
