import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { SketchHeadline } from './sketch-headline.component';

it('reads as a normal headline, with no controls and hidden mascots', async () => {
  const { container } = render(
    <SketchHeadline
      id="title"
      lines={[
        ['Your ', { mark: 'ring', word: 'agent' }, ' ', { mark: 'arrow', word: 'adds it.' }],
        ['You ', { mark: 'line', word: 'change it.' }],
      ]}
      text="Ordinary code."
    />,
  );
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
    'Your agent adds it.You change it.',
  );
  expect(screen.queryByRole('button')).toBeNull();
  expect(container.querySelectorAll('[aria-hidden] [data-mascot]')).toHaveLength(2);
  expect((await axe.run(container)).violations).toEqual([]);
});
