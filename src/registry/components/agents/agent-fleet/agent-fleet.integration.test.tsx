import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentFleet } from './agent-fleet.component';
import type { FleetAgent, FleetStatus } from './agent-fleet.types';

const agent = (name: string, status: FleetStatus, more: Partial<FleetAgent> = {}): FleetAgent => ({
  id: name.toLowerCase(),
  name,
  color: '#6d3fd1',
  status,
  ...more,
});
const before = [agent('Ann', 'running', { progress: 0.4, runtime: 65 }), agent('Ben', 'running')];
const after = [agent('Ann', 'running'), agent('Ben', 'waiting', { need: 'Send it?' })];
const names = () =>
  screen.getAllByRole('listitem').map((row) => /Ann|Ben|Cy/.exec(row.textContent ?? '')?.[0]);
const pick = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });
const act = () => {};
const handler = () => vi.fn<(id: string) => void>();

it('says for every agent what it is, does and needs', () => {
  render(<AgentFleet label="Team" agents={[...before, ...after.slice(1)]} />);
  const [first, second] = screen.getAllByRole('listitem');
  expect(first).toHaveTextContent('Needs you');
  expect(first).toHaveTextContent('Send it?');
  expect(second).toHaveTextContent('Running');
  expect(second).toHaveTextContent('1 min 5 s');
  expect(second).toHaveTextContent('40%');
});

it('moves an agent up when it needs somebody', () => {
  const { rerender } = render(<AgentFleet label="Team" agents={before} />);
  expect(names()).toEqual(['Ann', 'Ben']);
  rerender(<AgentFleet label="Team" agents={after} />);
  expect(names()).toEqual(['Ben', 'Ann']);
  expect(screen.getByText('Ben needs you. Send it?')).toBeInTheDocument();
});

it('keeps the order while the pointer is on it', async () => {
  const { rerender } = render(<AgentFleet label="Team" agents={before} onSelect={() => {}} />);
  await userEvent.hover(pick('Ann'));
  rerender(<AgentFleet label="Team" agents={after} onSelect={() => {}} />);
  expect(names()).toEqual(['Ann', 'Ben']);
  expect(pick('Ben')).toHaveTextContent('Needs you');
  await userEvent.unhover(pick('Ann'));
  await userEvent.hover(document.body);
  expect(names()).toEqual(['Ben', 'Ann']);
});

it('keeps the order while the keys are used, and moves with the arrows', async () => {
  const onSelect = handler();
  const { rerender } = render(<AgentFleet label="Team" agents={before} onSelect={onSelect} />);
  await userEvent.tab();
  expect(pick('Ann')).toHaveFocus();
  rerender(<AgentFleet label="Team" agents={after} onSelect={onSelect} />);
  expect(names()).toEqual(['Ann', 'Ben']);
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(onSelect).toHaveBeenCalledExactlyOnceWith('ben');
  await userEvent.tab();
  expect(names()).toEqual(['Ben', 'Ann']);
});

it('marks the agent that is open', () => {
  render(<AgentFleet label="Team" agents={before} selected="ben" onSelect={() => {}} />);
  expect(pick('Ben')).toHaveAttribute('aria-current', 'true');
  expect(pick('Ann')).toHaveAttribute('aria-current', 'false');
});

it('stops, then retries, but not with one double click', async () => {
  const [onStop, onRetry] = [handler(), handler()];
  const props = { label: 'Team', onStop, onRetry };
  const { rerender } = render(<AgentFleet {...props} agents={[agent('Ann', 'running')]} />);
  onStop.mockImplementation(() =>
    rerender(<AgentFleet {...props} agents={[agent('Ann', 'stopped')]} />),
  );
  await userEvent.dblClick(screen.getByRole('button', { name: 'Stop Ann' }));
  expect(onStop).toHaveBeenCalledExactlyOnceWith('ann');
  expect(onRetry).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Retry Ann' }));
  expect(onRetry).toHaveBeenCalledExactlyOnceWith('ann');
  rerender(<AgentFleet {...props} agents={[agent('Ann', 'done')]} />);
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByRole('region', { name: 'Team' })).toHaveFocus();
});

it('shows something useful without agents', () => {
  const { rerender } = render(<AgentFleet label="Team" agents={[]} />);
  expect(screen.getByText('No agents yet.')).toBeInTheDocument();
  rerender(<AgentFleet label="Team" agents={[]} empty={<a href="#start">Start one</a>} />);
  expect(screen.getByRole('link', { name: 'Start one' })).toBeInTheDocument();
});

it('has no accessibility violations', async () => {
  const agents = [...after, agent('Cy', 'failed', { step: 'No answer' })];
  const { container, rerender } = render(<AgentFleet label="Team" agents={agents} />);
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<AgentFleet label="Team" agents={agents} onSelect={act} onStop={act} onRetry={act} />);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(within(container).getAllByRole('button')).toHaveLength(6);
});
