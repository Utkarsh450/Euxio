import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { AgentEvals } from './agent-evals.component';

const cases = [
  { id: 'a', name: 'Refund', result: 'passed', before: 'passed' },
  { id: 'b', name: 'Nuts', result: 'failed', before: 'passed', detail: 'It added walnuts.' },
  { id: 'c', name: 'Polish', result: 'passed', before: 'failed' },
] as const;

it('is one tab stop, and the arrow keys read out each test', async () => {
  const user = userEvent.setup();
  const { container } = render(<AgentEvals title="Version 14" cases={cases} />);
  expect(screen.getByText('67%')).toBeInTheDocument();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Refund: passed' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  const nuts = screen.getByRole('button', { name: 'Nuts: failed, worked before' });
  expect(nuts).toHaveFocus();
  expect(nuts).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('It added walnuts.')).toBeInTheDocument();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Broken now 1' })).toHaveFocus();
  expect((await axe.run(container)).violations).toEqual([]);
});
