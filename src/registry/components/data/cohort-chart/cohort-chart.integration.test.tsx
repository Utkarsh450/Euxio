import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { CohortChart } from './cohort-chart.component';

const cohorts = [
  { id: 'a', label: 'May', size: 300, values: [60, 40, 20] },
  { id: 'b', label: 'June', size: 100, values: [80, 60] },
];
const setup = () => render(<CohortChart label="Who stays" cohorts={cohorts} />);
const cell = (name: string) => screen.getByRole('button', { name });

describe('CohortChart', () => {
  it('tells the numbers of the cell under the pointer, then of everyone again', () => {
    setup();
    expect(screen.getByText('20% stay after 3 months')).toBeInTheDocument();
    fireEvent.pointerEnter(cell('60%, June, month 2'));
    expect(screen.getByText('60% of June stayed')).toBeInTheDocument();
    fireEvent.pointerLeave(screen.getByRole('table'));
    expect(screen.getByText('20% stay after 3 months')).toBeInTheDocument();
  });

  it('is one Tab stop, and the arrow keys go from cell to cell', async () => {
    setup();
    await userEvent.tab();
    expect(cell('60%, May, month 1')).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowDown}');
    expect(cell('60%, June, month 2')).toHaveFocus();
    expect(screen.getByText('60% of June stayed')).toBeInTheDocument();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('is a table with names for rows and columns', () => {
    setup();
    expect(screen.getByRole('table', { name: 'Who stays' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'June' })).toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
