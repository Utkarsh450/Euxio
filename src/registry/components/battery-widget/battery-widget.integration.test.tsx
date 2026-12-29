import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { BatteryWidget } from './battery-widget.component';

it('says how full it is, and that it charges', async () => {
  const { container, rerender } = render(<BatteryWidget level={81.6} note="9 h left" />);
  const widget = screen.getByRole('article', { name: 'Battery' });
  expect(widget).toHaveTextContent('82');
  expect(widget).not.toHaveTextContent('charging');
  rerender(<BatteryWidget level={40} charging note="Soon full" />);
  expect(screen.getByText('charging')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
