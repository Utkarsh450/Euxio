import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { RopeFlow } from './rope-flow.component';
import type { RopeFlowProps } from './rope-flow.types';

const steps = [
  { id: 'read', label: 'Read', state: 'done', note: '12 found', x: 20, y: 50 },
  { id: 'send', label: 'Send', state: 'running', x: 80, y: 50 },
] as const;
const links = [{ from: 'read', to: 'send' }];

it('tells every step, its state and where it leads', async () => {
  const { container } = render(
    <RopeFlow label="Tickets" steps={steps} links={links} className="h-80" />,
  );
  expect(screen.getByRole('region', { name: 'Tickets' })).toHaveClass('h-80');
  const [first, second] = container.querySelectorAll('li');
  expect(first).toHaveTextContent('Read12 found. Done. Leads to Send.');
  expect(second).toHaveTextContent('Running. The last step.');
  expect(container.querySelector('button')).toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
});

it('moves a step with the arrow keys', async () => {
  const onStepMove = vi.fn<NonNullable<RopeFlowProps['onStepMove']>>();
  const { container } = render(
    <RopeFlow label="Tickets" steps={steps} links={links} onStepMove={onStepMove} />,
  );
  // Without a layout the board has no width, so it counts as narrow and runs down.
  container.querySelector('button')?.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(onStepMove).toHaveBeenLastCalledWith('read', { x: 23, y: 50 });
});
