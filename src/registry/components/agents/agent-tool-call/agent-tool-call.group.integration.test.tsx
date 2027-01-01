import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentToolCalls } from './agent-tool-call.group';
import type { ToolCall, ToolCallStatus } from './agent-tool-call.types';

const calls = (...states: ToolCallStatus[]): ToolCall[] =>
  states.map((status, at) => ({
    id: `${at}`,
    name: `tool_${at}`,
    status,
    input: { at },
    output: 'x',
  }));
const head = () => screen.getByRole('button', { name: /^Us(ed|ing)/ });

it('is open while it works, and folds when all is done', () => {
  const { rerender } = render(<AgentToolCalls calls={calls('done', 'running')} />);
  expect(head()).toHaveAttribute('aria-expanded', 'true');
  rerender(<AgentToolCalls calls={calls('done', 'done')} />);
  expect(head()).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('tool_0').closest('[inert]')).not.toBeNull();
});

it('stays open for somebody who is reading a call', async () => {
  const { rerender } = render(<AgentToolCalls calls={calls('done', 'running')} />);
  await userEvent.click(screen.getByRole('button', { name: /^tool_0/ }));
  rerender(<AgentToolCalls calls={calls('done', 'done')} />);
  expect(head()).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('button', { name: /^tool_0/ })).toHaveFocus();
});

it('stays closed for somebody who closed it, also when it goes on', async () => {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  const { rerender } = render(
    <AgentToolCalls calls={calls('running', 'queued')} onOpenChange={onOpenChange} />,
  );
  await userEvent.click(head());
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  rerender(<AgentToolCalls calls={calls('done', 'running')} />);
  expect(head()).toHaveAttribute('aria-expanded', 'false');
});

it('stays open with a failure, and only one voice speaks', () => {
  render(<AgentToolCalls calls={calls('done', 'failed')} />);
  expect(head()).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('1 failed')).toBeInTheDocument();
  expect(screen.getAllByRole('status')).toHaveLength(1);
});

it('shows nothing without calls, and does what its owner says', () => {
  const { container, rerender } = render(<AgentToolCalls calls={[]} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<AgentToolCalls calls={calls('done')} open />);
  expect(head()).toHaveAttribute('aria-expanded', 'true');
});

it('has no accessibility violations, open or folded', async () => {
  const { container, rerender } = render(<AgentToolCalls calls={calls('done', 'failed')} />);
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<AgentToolCalls calls={calls('done', 'done')} />);
  expect((await axe.run(container)).violations).toEqual([]);
});
