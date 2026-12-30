import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { Timeline } from './timeline.component';

it('lists the steps in order, and has begun with the first', async () => {
  const { container } = render(
    <Timeline
      items={[
        { id: 'a', when: '2019', title: 'A cart', content: 'Forty loaves.' },
        { id: 'b', when: '2020', title: 'An oven' },
      ]}
    />,
  );
  const steps = screen.getAllByRole('listitem');
  expect(steps.map((step) => step.textContent)).toEqual(['2019A cartForty loaves.', '2020An oven']);
  const options = { rules: { 'heading-order': { enabled: false } } };
  expect((await axe.run(container, options)).violations).toEqual([]);
});
