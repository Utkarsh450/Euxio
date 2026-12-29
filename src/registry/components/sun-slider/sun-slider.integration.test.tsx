import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { SunSlider } from './sun-slider.component';

function Example() {
  const [value, setValue] = useState(480);
  return <SunSlider label="Alarm" value={value} onValueChange={setValue} className="w-60" />;
}

it('is one slider that reads out the time', async () => {
  const { container } = render(<Example />);
  const slider = screen.getByRole('slider', { name: 'Alarm' });
  expect(slider).toHaveAttribute('aria-valuetext', '8:00 AM, 11 h 30 min of light left');
  fireEvent.change(slider, { target: { value: '1200' } });
  expect(slider).toHaveAttribute('aria-valuetext', '8:00 PM, 10 h 30 min until sunrise');
  expect(screen.getByText('8:00 PM')).toBeVisible();
  expect(container.firstChild).toHaveClass('w-60');
  expect((await axe.run(container)).violations).toEqual([]);
});
