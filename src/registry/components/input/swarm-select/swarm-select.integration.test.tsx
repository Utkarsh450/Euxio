import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { SwarmSelect } from './swarm-select.component';

const options = [
  { value: 'a', label: 'Ash' },
  { value: 'b', label: 'Birch' },
  { value: 'c', label: 'Cedar' },
];

it('opens, moves with the keys, and sends its value with a form', async () => {
  const onValueChange = vi.fn<(value: string) => void>();
  const { container } = render(
    <SwarmSelect
      label="Wood"
      name="wood"
      options={options}
      defaultValue="a"
      onValueChange={onValueChange}
    />,
  );
  const button = screen.getByRole('combobox', { name: 'Wood Ash' });
  expect((await axe.run(container)).violations).toEqual([]);
  fireEvent.keyDown(button, { key: 'ArrowDown' });
  expect(button).toHaveAttribute('aria-expanded', 'true');
  fireEvent.keyDown(button, { key: 'End' });
  const last = screen.getByRole('option', { name: 'Cedar', hidden: true });
  expect(button).toHaveAttribute('aria-activedescendant', last.id);
  fireEvent.keyDown(button, { key: 'b' });
  fireEvent.keyDown(button, { key: 'Enter' });
  expect(onValueChange.mock.calls).toEqual([['b']]);
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(container.querySelector('input[name="wood"]')).toHaveValue('b');
});

it('closes without a choice, and leaves a given value to its owner', () => {
  const onValueChange = vi.fn<(value: string) => void>();
  render(<SwarmSelect label="Wood" options={options} value="a" onValueChange={onValueChange} />);
  const button = screen.getByRole('combobox');
  fireEvent.click(button);
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(button).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('option', { name: 'Birch', hidden: true }));
  expect(onValueChange).toHaveBeenCalledWith('b');
  expect(button).toHaveTextContent('Ash');
});
