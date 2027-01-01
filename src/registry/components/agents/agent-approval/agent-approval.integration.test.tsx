import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentApproval } from './agent-approval.component';
import type { AgentApprovalProps } from './agent-approval.types';

const setup = (first: Partial<AgentApprovalProps> = {}) => {
  const calls = {
    onApprove: vi.fn<() => void>(),
    onReject: vi.fn<(reason?: string) => void>(),
    onEdit: vi.fn<(command: string) => void>(),
  };
  const ask = (more: Partial<AgentApprovalProps>) => (
    <AgentApproval
      title="Delete 3 rows"
      target="customers"
      effect="Cannot be undone"
      command="DELETE 3"
      status="waiting"
      {...calls}
      {...more}
    />
  );
  const view = render(ask(first));
  return {
    ...calls,
    ...view,
    change: (more: Partial<AgentApprovalProps>) => view.rerender(ask(more)),
  };
};
const button = (name: string) => screen.getByRole('button', { name });

it('shows what it will do, to what, and what happens then', () => {
  setup({ expiresIn: 75, agent: { id: 'a', name: 'Builder', color: '#000' }, className: 'mt-2' });
  const card = screen.getByRole('region', { name: 'Delete 3 rows' });
  expect(card).toHaveClass('mt-2');
  for (const text of [
    'Delete 3 rows',
    'customers',
    'Cannot be undone',
    'DELETE 3',
    'Builder',
    'Needs you',
  ]) {
    expect(card).toHaveTextContent(text);
  }
  expect(screen.getByRole('timer')).toHaveTextContent('1:15');
});

it('approves with one press, and only once while the answer is on its way', async () => {
  const { onApprove, onReject, change } = setup();
  await userEvent.click(button('Approve'));
  expect(onApprove).toHaveBeenCalledOnce();
  change({ pending: 'approve' });
  await userEvent.click(button('Approve'));
  await userEvent.click(button('Reject'));
  expect(onApprove).toHaveBeenCalledOnce();
  expect(onReject).not.toHaveBeenCalled();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent('Approving');
});

it('rejects with a reason or without one, by keyboard alone', async () => {
  const { onReject } = setup();
  button('Reject').focus();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByRole('textbox', { name: 'What should it do instead?' })).toHaveFocus();
  await userEvent.keyboard('Archive them{Enter}');
  expect(onReject).toHaveBeenLastCalledWith('Archive them');
  await userEvent.click(button('Reject'));
  await userEvent.keyboard('{Enter}');
  expect(onReject).toHaveBeenLastCalledWith(undefined);
});

it('edits the command without approving it, and Escape changes nothing', async () => {
  const { onApprove, onEdit } = setup();
  await userEvent.click(button('Edit'));
  // Nobody can approve something else than what they see.
  expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
  const field = screen.getByRole('textbox', { name: 'Command' });
  expect(field).toHaveValue('DELETE 3');
  await userEvent.keyboard('0{Escape}');
  expect(onEdit).not.toHaveBeenCalled();
  await userEvent.click(button('Edit'));
  await userEvent.clear(screen.getByRole('textbox'));
  await userEvent.click(button('Save'));
  expect(onEdit).not.toHaveBeenCalled();
  await userEvent.type(screen.getByRole('textbox'), 'DELETE 2{Control>}{Enter}{/Control}');
  expect(onEdit).toHaveBeenCalledExactlyOnceWith('DELETE 2');
  expect(onApprove).not.toHaveBeenCalled();
});

it('says how long a command is that does not fit', () => {
  const { change } = setup();
  expect(screen.queryByText(/lines/)).toBeNull();
  change({ command: Array.from({ length: 60 }, () => 'rm x').join('\n') });
  expect(screen.getByText('60 lines. Scroll to read all of them.')).toBeInTheDocument();
});

it('has no Edit button without a way to save', () => {
  setup({ onEdit: undefined });
  expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
});

it('says why it did not work, and lets people try again', async () => {
  const { onApprove } = setup({ error: 'No connection' });
  expect(screen.getByText('No connection')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Did not work: No connection');
  await userEvent.click(button('Approve'));
  expect(onApprove).toHaveBeenCalledOnce();
});

it('keeps the focus in the card when it is decided, also while someone is typing', async () => {
  const { change } = setup();
  await userEvent.click(button('Edit'));
  change({ status: 'expired', note: 'Nobody answered' });
  expect(screen.getByRole('region')).toHaveFocus();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
  expect(screen.getByText('Nobody answered')).toBeInTheDocument();
  expect(screen.getByText('Expired')).toBeInTheDocument();
  await userEvent.click(document.body);
  change({ status: 'waiting' });
  expect(screen.getByRole('region')).not.toHaveFocus();
});

it('folds into one line once it is decided, and opens again to look it up', async () => {
  const { change, container } = setup({ danger: true });
  expect(screen.getByText('Risky')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Details' })).toBeNull();
  const sheet = container.querySelector('pre')?.closest('[style]');
  expect(sheet).not.toHaveAttribute('inert');
  change({ status: 'approved', note: 'By Ada' });
  const details = button('Details');
  expect(details).toHaveAttribute('aria-expanded', 'false');
  expect(sheet).toHaveAttribute('inert');
  await userEvent.click(details);
  expect(details).toHaveAttribute('aria-expanded', 'true');
  expect(sheet).not.toHaveAttribute('inert');
  expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
});

it('keeps what someone types while the time counts down', async () => {
  const { change } = setup({ expiresIn: 90 });
  await userEvent.click(button('Edit'));
  await userEvent.keyboard(' now');
  for (let left = 89; left > 40; left -= 1) change({ expiresIn: left });
  expect(screen.getByRole('textbox')).toHaveValue('DELETE 3 now');
  await waitFor(() => expect(screen.getByRole('textbox')).toHaveFocus());
});

it('gives out its element, and has no accessibility violations in any state', async () => {
  const ref = { current: null };
  const { container, change } = setup({ ref });
  expect(ref.current).toBe(screen.getByRole('region'));
  await userEvent.click(button('Reject'));
  expect((await axe.run(container)).violations).toEqual([]);
  for (const status of ['waiting', 'approved', 'rejected', 'expired'] as const) {
    change({ status, expiresIn: 12, note: 'By Ada', error: 'No connection' });
    expect((await axe.run(container)).violations).toEqual([]);
  }
});
