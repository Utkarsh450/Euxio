import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { ActivityRings } from './activity-rings.component';

const goals = [
  { id: 'move', label: 'Move', unit: 'kcal', goal: 500, color: 'red' },
  { id: 'stand', label: 'Stand', unit: 'h', goal: 10, color: 'blue' },
];
const days = [
  { id: 'mon', name: 'Monday', values: { move: 750, stand: 5 } },
  { id: 'tue', name: 'Tuesday', values: { move: 500, stand: 10 } },
];
const setup = () =>
  render(<ActivityRings label="Your week" goals={goals} days={days} defaultDayId="mon" />);
const button = (name: string | RegExp) => screen.getByRole('button', { name });

describe('ActivityRings', () => {
  it('shows another day', async () => {
    setup();
    expect(screen.getByText('1 of 2 closed')).toBeInTheDocument();
    await userEvent.click(button('Tuesday'));
    expect(button('Tuesday')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Monday')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('All closed')).toBeInTheDocument();
  });

  it('keeps one goal in the middle until it is clicked again', async () => {
    setup();
    await userEvent.click(button(/^Move/));
    fireEvent.pointerLeave(button(/^Move/));
    expect(screen.getByText('150')).toBeInTheDocument();
    await userEvent.click(button(/^Move/));
    fireEvent.pointerLeave(button(/^Move/));
    expect(screen.getByText('75')).toBeInTheDocument();
  });

  it('shows a goal while the pointer is on its ring', () => {
    const { container } = setup();
    const ring = container.querySelector('[data-ring="stand"]');
    if (!ring) throw new Error('No ring');
    fireEvent.pointerEnter(ring);
    expect(screen.getByText('50')).toBeInTheDocument();
    fireEvent.pointerLeave(ring);
    expect(screen.getByText('75')).toBeInTheDocument();
  });

  it('starts with the last day when none is given', () => {
    render(<ActivityRings label="Your week" goals={goals} days={days} />);
    expect(button('Tuesday')).toHaveAttribute('aria-pressed', 'true');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
