import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { AreaChart } from './area-chart.component';

const chart = (days = ['Mon', 'Tue', 'Wed']) => (
  <AreaChart
    label="Visitors"
    labels={days}
    series={[
      { id: 'phone', label: 'Phone', values: [10, 20, 30].slice(0, days.length) },
      { id: 'laptop', label: 'Laptop', values: [1, 2, 3].slice(0, days.length) },
    ]}
  />
);
const slider = () => screen.getByRole('slider', { name: 'Visitors, point in time' });

describe('AreaChart', () => {
  it('shows the total, then the numbers of the moment you point at', () => {
    render(chart());
    expect(screen.getByText('66', { selector: '.sr-only' })).toBeInTheDocument();
    slider().getBoundingClientRect = () => new DOMRect(0, 0, 200, 100);
    fireEvent.pointerMove(slider(), { clientX: 100 });
    expect(screen.getByRole('figure')).toHaveTextContent('Visitors · Tue');
    expect(screen.getByText('22', { selector: '.sr-only' })).toBeInTheDocument();
    fireEvent.pointerLeave(slider());
    expect(screen.getByText('66', { selector: '.sr-only' })).toBeInTheDocument();
  });

  it('says the numbers to a screen reader as the arrow keys move', async () => {
    render(chart());
    await userEvent.tab();
    fireEvent.change(slider(), { target: { value: '0' } });
    expect(slider()).toHaveAttribute('aria-valuetext', 'Mon: Phone 10, Laptop 1');
  });

  it('draws the curves, and survives fewer days while you point at the last', async () => {
    const { container, rerender } = render(chart());
    const line = () => container.querySelector('[data-series="0"] path:last-child');
    await waitFor(() => expect(line()?.getAttribute('d')).not.toMatch(/^M0,100C.* 100,100$/));
    fireEvent.change(slider(), { target: { value: '1' } });
    rerender(chart(['Mon']));
    expect(screen.getByRole('figure')).toHaveTextContent('Visitors · Mon');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(chart());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
