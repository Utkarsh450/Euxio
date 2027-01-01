import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { HabitWidget } from './habit-widget.component';

function Example() {
  const [done, setDone] = useState(0);
  return (
    <HabitWidget
      name="Read"
      icon={<svg />}
      unit="pages"
      goal={20}
      step={10}
      done={done}
      onDoneChange={setDone}
    />
  );
}

it('fills with every press, and can start again', async () => {
  const { container } = render(<Example />);
  await userEvent.click(screen.getByRole('button', { name: 'Add 10 pages' }));
  expect(screen.getByRole('status')).toHaveTextContent('10 pages left');
  await userEvent.click(screen.getByRole('button', { name: 'Add 10 pages' }));
  expect(screen.getByRole('status')).toHaveTextContent('Done for today');
  await userEvent.click(screen.getByRole('button', { name: 'Start again' }));
  expect(screen.getByRole('status')).toHaveTextContent('20 pages left');
  expect((await axe.run(container)).violations).toEqual([]);
});
