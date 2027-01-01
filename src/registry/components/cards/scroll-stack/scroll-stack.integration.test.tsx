import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ScrollStack } from './scroll-stack.component';

it('stops each card a little below the one before it', async () => {
  const { container } = render(
    <ScrollStack
      top={10}
      peek={8}
      cards={[
        { id: 'a', content: 'Plan' },
        { id: 'b', content: 'Build' },
      ]}
    />,
  );
  expect(screen.getByText('Plan').parentElement).toHaveStyle({ top: '10px' });
  expect(screen.getByText('Build').parentElement).toHaveStyle({ top: '18px' });
  expect((await axe.run(container)).violations).toEqual([]);
});
