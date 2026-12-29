import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { WorkoutCalendar } from './workout-calendar.component';

it('marks a day as done', async () => {
  const onDoneChange = vi.fn<(done: number[]) => void>();
  const { container } = render(
    <WorkoutCalendar
      title="Workouts"
      year={2027}
      month={1}
      today={14}
      done={[3]}
      onDoneChange={onDoneChange}
    />,
  );
  expect(screen.getByRole('button', { name: 'January 3', pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'January 14' })).toHaveAttribute(
    'aria-current',
    'date',
  );
  await userEvent.click(screen.getByRole('button', { name: 'January 14' }));
  expect(onDoneChange).toHaveBeenCalledExactlyOnceWith([3, 14]);
  expect((await axe.run(container)).violations).toEqual([]);
});
