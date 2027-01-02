import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { SeesawSwitch } from './seesaw-switch.component';

it('is a switch, with or without an owner', async () => {
  const onCheckedChange = vi.fn<(isOn: boolean) => void>();
  const { container, rerender } = render(<SeesawSwitch onCheckedChange={onCheckedChange} />);
  expect((await axe.run(container)).violations).toEqual([]);
  const control = screen.getByRole('switch', { name: 'Dark mode' });
  fireEvent.click(control);
  expect(control).toBeChecked();
  expect(onCheckedChange).toHaveBeenLastCalledWith(true);
  rerender(<SeesawSwitch checked={false} onCheckedChange={onCheckedChange} />);
  fireEvent.click(control);
  expect(control).not.toBeChecked();
});
