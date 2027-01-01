import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { SwitchWidget } from './switch-widget.component';

function Example() {
  const [on, setOn] = useState(false);
  return <SwitchWidget icon={<svg />} label="Wi-Fi" detail="Studio" on={on} onChange={setOn} />;
}

it('turns on with a click anywhere, or with the keyboard', async () => {
  const { container } = render(<Example />);
  const wifi = screen.getByRole('switch', { name: 'Wi-Fi' });
  await userEvent.click(screen.getByText('Off'));
  expect(wifi).toBeChecked();
  expect(screen.getByText('On, Studio')).toBeInTheDocument();
  wifi.focus();
  await userEvent.keyboard(' ');
  expect(wifi).not.toBeChecked();
  expect((await axe.run(container)).violations).toEqual([]);
});
