import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { ControlCenter } from './control-center.component';

it('changes the value and presses the buttons', async () => {
  const onValueChange = vi.fn<(value: number) => void>();
  const onToggle = vi.fn<(id: string) => void>();
  const { container } = render(
    <ControlCenter
      label="Volume"
      icon={<svg />}
      value={40}
      onValueChange={onValueChange}
      onToggle={onToggle}
      buttons={[
        { id: 'light', label: 'Flashlight', icon: <svg />, on: false },
        { id: 'signal', label: 'Mobile data', icon: <svg />, on: true },
      ]}
    />,
  );
  fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '41' } });
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(41);
  await userEvent.click(screen.getByRole('button', { name: 'Flashlight' }));
  expect(onToggle).toHaveBeenCalledExactlyOnceWith('light');
  expect(screen.getByRole('button', { name: 'Mobile data', pressed: true })).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
