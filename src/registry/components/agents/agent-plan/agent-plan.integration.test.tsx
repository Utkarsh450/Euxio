import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { AgentPlan } from './agent-plan.component';
import type { AgentPlanProps, PlanStep } from './agent-plan.types';

const start: readonly PlanStep[] = ['Read', 'Write', 'Send'].map((label) => ({ id: label, label }));
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const order = () =>
  screen.getAllByRole('button', { name: /^Move / }).map((one) => one.getAttribute('aria-label'));

const run = (...states: NonNullable<PlanStep['status']>[]) =>
  start.map((step, index) => ({ ...step, status: states[index] }));

function Plan({ onChange, ...props }: Partial<AgentPlanProps> & { onChange?: () => void }) {
  const [steps, setSteps] = useState(props.steps ?? start);
  return (
    <AgentPlan
      title="Launch"
      status="waiting"
      onApprove={() => {}}
      {...props}
      steps={steps}
      onStepsChange={(next) => {
        setSteps(next);
        onChange?.();
      }}
    />
  );
}

it('moves a step with the arrow keys and keeps the focus on it', async () => {
  const onChange = vi.fn<() => void>();
  render(<Plan onChange={onChange} />);
  button(/^Move Read/).focus();
  await userEvent.keyboard('{ArrowUp}{ArrowDown}');
  expect(order()).toEqual(['Move Write, place 1', 'Move Read, place 2', 'Move Send, place 3']);
  expect(button(/^Move Read/)).toHaveFocus();
  expect(screen.getByText('Read is now 2 of 3')).toBeInTheDocument();
  expect(onChange).toHaveBeenCalledOnce();
});

it('changes the text of a step: Enter keeps it, Escape does not', async () => {
  render(<Plan />);
  await userEvent.click(button('Write'));
  await userEvent.keyboard('Write it{Enter}');
  expect(button('Write it')).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard('Never mind{Escape}');
  expect(button('Write it')).toHaveFocus();
  expect(screen.queryByText('Never mind')).toBeNull();
});

it('keeps a changed text when people click elsewhere', async () => {
  render(<Plan />);
  await userEvent.click(button('Write'));
  await userEvent.keyboard('Write it');
  await userEvent.click(document.body);
  expect(button('Write it')).toBeInTheDocument();
});

it('removes steps and brings them back, the last one first', async () => {
  render(<Plan />);
  await userEvent.click(button('Remove Read'));
  expect(button('Remove Write')).toHaveFocus();
  await userEvent.click(button('Remove Write'));
  expect(order()).toEqual(['Move Send, place 1']);
  await userEvent.click(button('Undo'));
  await userEvent.click(button('Undo'));
  expect(order()).toEqual(['Move Read, place 1', 'Move Write, place 2', 'Move Send, place 3']);
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});

it('adds several steps in a row, and stops with Escape', async () => {
  render(<Plan steps={[]} />);
  expect(screen.getByText('No steps yet. Add the first one.')).toBeInTheDocument();
  expect(button('Approve')).toHaveAttribute('aria-disabled', 'true');
  await userEvent.click(button('Add step'));
  await userEvent.keyboard('One{Enter}Two{Enter}{Escape}');
  expect(order()).toEqual(['Move One, place 1', 'Move Two, place 2']);
  expect(button('Approve')).toHaveAttribute('aria-disabled', 'false');
});

it('changes nothing while the answer is on its way', async () => {
  const onChange = vi.fn<() => void>();
  const onApprove = vi.fn<() => void>();
  render(<Plan pending onChange={onChange} onApprove={onApprove} />);
  button(/^Move Read/).focus();
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.click(button('Remove Read'));
  await userEvent.click(button('Approve'));
  expect(onChange).not.toHaveBeenCalled();
  expect(onApprove).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Add step' })).toBeNull();
});

it('hides what its owner does not allow, and shows why it failed', () => {
  render(<Plan canAdd={false} error="Offline" />);
  expect(screen.queryByRole('button', { name: 'Add step' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Reject' })).toBeNull();
  expect(screen.getByText('Offline')).toBeInTheDocument();
});

it('shows how far it is, and folds when it is done', async () => {
  const props = { title: 'Launch', onStepsChange: () => {}, onApprove: () => {} };
  const { rerender } = render(
    <AgentPlan {...props} status="approved" steps={run('done', 'running', 'queued')} />,
  );
  expect(screen.getByText('1 of 3 done')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Move/ })).toBeNull();
  expect(button('Steps')).toHaveAttribute('aria-expanded', 'true');
  rerender(<AgentPlan {...props} status="approved" steps={run('done', 'done', 'done')} />);
  expect(button('Steps')).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(button('Steps'));
  expect(button('Steps')).toHaveAttribute('aria-expanded', 'true');
});

it('keeps the focus in the card when it is approved', async () => {
  const props = { title: 'Launch', steps: start, onStepsChange: () => {}, onApprove: () => {} };
  const { rerender } = render(<AgentPlan {...props} status="waiting" />);
  await userEvent.click(button('Approve'));
  rerender(<AgentPlan {...props} status="approved" />);
  expect(screen.getByRole('region', { name: 'Launch' })).toHaveFocus();
});

it('has no accessibility violations, before and after the decision', async () => {
  const props = { title: 'Launch', steps: start, onStepsChange: () => {}, onApprove: () => {} };
  const { container, rerender } = render(<AgentPlan {...props} status="waiting" />);
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<AgentPlan {...props} status="approved" />);
  expect((await axe.run(container)).violations).toEqual([]);
});

const place = (row: HTMLElement) => [...(row.parentElement?.children ?? [])].indexOf(row);

function SlowOwner() {
  const [steps, setSteps] = useState<readonly PlanStep[]>(
    ['One', 'Two', 'Three', 'Four', 'Five'].map((label) => ({ id: label, label })),
  );
  return (
    <AgentPlan
      title="Plan"
      steps={steps}
      status="waiting"
      onApprove={() => {}}
      onStepsChange={(next) => void Promise.resolve().then(() => setSteps(next))}
    />
  );
}

it('follows a moved step also when the new order comes later', async () => {
  // jsdom has no layout, so every step is 40 pixels tall and 100 of them fit.
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function top(
    this: HTMLElement,
  ) {
    return place(this) * 40;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100);
  render(<SlowOwner />);
  const list = screen.getByRole('list');
  screen.getByRole('button', { name: /^Move One/ }).focus();
  await userEvent.keyboard('{End}');
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Move One, place 5/ })).toBeInTheDocument(),
  );
  await waitFor(() => expect(list.scrollTop).toBe(100));
  vi.restoreAllMocks();
});
