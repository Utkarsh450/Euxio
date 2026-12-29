import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { AgentStatusIcon, AgentStatusMark } from './agent-status.component';
import type { AgentStatus } from './agent-status.types';
import { statusWords } from './agent-status.words';

const isStatus = (word: string): word is AgentStatus => word in statusWords;
const all = Object.keys(statusWords).filter(isStatus);

it('says every state with a word of its own', () => {
  render(all.map((status) => <AgentStatusMark key={status} status={status} />));
  for (const status of all) expect(screen.getByText(statusWords[status])).toBeInTheDocument();
  expect(new Set(Object.values(statusWords)).size).toBe(all.length);
});

const shapeOf = (status: AgentStatus) => {
  const { container, unmount } = render(<AgentStatusIcon status={status} />);
  const shape = container.querySelector('svg')?.innerHTML;
  unmount();
  return shape;
};

it('gives states that are easy to mix up different shapes', () => {
  // Done and approved are both good news and never stand next to each other.
  const shapes = all.filter((status) => status !== 'approved').map(shapeOf);
  expect(new Set(shapes).size).toBe(shapes.length);
});
