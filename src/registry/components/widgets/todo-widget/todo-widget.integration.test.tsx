import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { TodoWidget } from './todo-widget.component';

it('ticks an item', async () => {
  const onItemChange = vi.fn<(id: string, done: boolean) => void>();
  const { container } = render(
    <TodoWidget
      title="Today"
      onItemChange={onItemChange}
      items={[
        { id: 'a', label: 'Gym', done: true },
        { id: 'b', label: 'Bills', done: false },
      ]}
    />,
  );
  expect(screen.getByRole('checkbox', { name: 'Gym' })).toBeChecked();
  await userEvent.click(screen.getByText('Bills'));
  expect(onItemChange).toHaveBeenCalledExactlyOnceWith('b', true);
  expect((await axe.run(container)).violations).toEqual([]);
});
