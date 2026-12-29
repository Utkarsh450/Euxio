import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { AgentTrace } from './agent-trace.component';
import type { AgentStep } from './agent-trace.types';

const read: AgentStep = {
  id: 'read',
  label: 'Read 4 files',
  status: 'done',
  icon: '1',
  detail: 'a.ts',
};
const test: AgentStep = { id: 'test', label: 'Running tests', status: 'running', icon: '2' };
const trace = (...steps: AgentStep[]) => <AgentTrace label="Work" steps={steps} />;

describe('AgentTrace', () => {
  it('grows as the work goes on, and says when it is busy', () => {
    const { rerender } = render(trace(read));
    expect(screen.getByRole('region', { name: 'Work' })).toHaveAttribute('aria-busy', 'false');
    rerender(trace(read, test));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Running tests');
  });

  it('opens and closes a step', async () => {
    render(trace(read));
    const button = screen.getByRole('button', { name: 'Read 4 files' });
    await userEvent.click(button);
    expect(screen.getByText('a.ts')).toBeInTheDocument();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(screen.queryByText('a.ts')).toBeNull());
  });

  it('shows why a step failed without a click', () => {
    const { rerender } = render(trace(read, test));
    rerender(trace(read, { ...test, label: 'Tests failed', status: 'failed', detail: '1 of 24' }));
    expect(screen.getByText('1 of 24')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Failed: Tests failed');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(trace(read, test));
    await userEvent.click(screen.getByRole('button', { name: 'Read 4 files' }));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
