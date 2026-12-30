import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { ModelPicker } from './model-picker.component';

const model = { text: 'For all days.', speed: 4, skill: 3, price: '$3' };
const models = [
  { ...model, id: 'a', name: 'Sprint' },
  { ...model, id: 'b', name: 'Daily' },
  { ...model, id: 'c', name: 'Deep', locked: 'Part of the Team plan.' },
];

it('is one choice with everything said in words, and leaves out what is locked', async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn<(id: string) => void>();
  const { container } = render(
    <ModelPicker models={models} value="a" onValueChange={onValueChange} />,
  );
  expect(screen.getByRole('group', { name: 'Model' })).toBeInTheDocument();
  const daily = screen.getByRole('radio', { name: 'Daily' });
  expect(daily).toHaveAccessibleDescription(/For all days.*4 of 5.*3 of 5.*\$3/);
  await user.click(daily);
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('b');
  const deep = screen.getByRole('radio', { name: 'Deep' });
  expect(deep).toBeDisabled();
  expect(deep).toHaveAccessibleDescription(/^Part of the Team plan\./);
  expect((await axe.run(container)).violations).toEqual([]);
});
