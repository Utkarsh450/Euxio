import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { PausePlan } from './pause-plan.component';
import type { PausePlanProps } from './pause-plan.types';

type Save = NonNullable<PausePlanProps['onSave']>;
function Example({ onSave }: { onSave: Save }) {
  const [paused, setPaused] = useState(0);
  return (
    <PausePlan
      plan="Pro plan"
      price={12}
      nextCharge="2027-01-14"
      paused={paused}
      onPausedChange={setPaused}
      onSave={onSave}
    />
  );
}

it('moves the next payment while people choose, then pauses and resumes', async () => {
  const onSave = vi.fn<Save>();
  const { container } = render(<Example onSave={onSave} />);
  expect(screen.getByText('Jan 14')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
  await userEvent.click(screen.getByRole('radio', { name: '3 months' }));
  expect(await screen.findByText('Apr 14')).toBeVisible();
  expect(screen.getByText('$36')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);

  await userEvent.click(screen.getByRole('button', { name: 'Pause 3 months' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Resume now' }));
  expect(await screen.findByRole('button', { name: 'Pause membership' })).toBeVisible();
  expect(onSave.mock.calls.map(([months]) => months)).toEqual([3, 0]);
});

it('changes nothing when people keep the plan or saving fails', async () => {
  const onSave = vi.fn<Save>().mockRejectedValue(new Error('No connection'));
  render(<Example onSave={onSave} />);
  await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
  await userEvent.click(screen.getByRole('button', { name: 'Keep plan' }));
  expect(onSave).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
  await userEvent.click(screen.getByRole('button', { name: 'Pause 1 month' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
  expect(screen.getByText('Active')).toBeVisible();
});
