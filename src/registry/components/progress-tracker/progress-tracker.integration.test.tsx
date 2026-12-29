import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ProgressTracker } from './progress-tracker.component';

const steps = [
  { id: 'cart', label: 'Cart', locked: true },
  { id: 'address', label: 'Address' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];
const items = () => screen.getAllByRole('listitem');

describe('ProgressTracker', () => {
  it('marks the current step and opens only visited, unlocked ones', async () => {
    const onStepSelect = vi.fn<(index: number) => void>();
    render(<ProgressTracker steps={steps} current={2} onStepSelect={onStepSelect} />);
    expect(items().map((item) => item.getAttribute('aria-current'))).toEqual([
      null,
      null,
      'step',
      null,
    ]);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    screen.getByRole('button', { name: 'Address, Done' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onStepSelect).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('lets people return to a step they already reached', () => {
    render(<ProgressTracker steps={steps} current={1} reached={2} onStepSelect={() => {}} />);
    expect(screen.getByRole('button', { name: 'Payment, Visited' })).toBeVisible();
  });

  it('is only a picture of the progress without a handler', () => {
    render(<ProgressTracker steps={steps} current={4} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Review')).toHaveTextContent('Review, Done');
  });

  it('shows and clears a problem', async () => {
    const wrong = steps.map((step) =>
      step.id === 'payment' ? { ...step, problem: 'Card declined' } : step,
    );
    const { rerender } = render(<ProgressTracker steps={wrong} current={2} />);
    expect(screen.getByText('!')).toBeInTheDocument();
    expect(screen.getByText('Payment')).toHaveTextContent('Card declined');
    rerender(<ProgressTracker steps={steps} current={2} />);
    await waitFor(() => expect(screen.queryByText('!')).not.toBeInTheDocument());
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(
      <ProgressTracker steps={steps} current={2} onStepSelect={() => {}} />,
    );
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
