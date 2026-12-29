import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { SecurityCheck } from './security-check.component';
import type { SecurityCheckProps } from './security-check.types';

const issues = [
  { id: 'devices', label: 'Old devices', action: 'Sign out' },
  { id: 'step', label: 'No second step' },
];
function Example({ onSolve }: Pick<SecurityCheckProps, 'onSolve'>) {
  const [solved, setSolved] = useState<readonly string[]>([]);
  return (
    <SecurityCheck
      account="mina@acme.com"
      issues={issues}
      solved={solved}
      onSolvedChange={setSolved}
      onSolve={onSolve}
    />
  );
}

it('solves one after the other until the account is protected', async () => {
  const { container } = render(<Example />);
  expect(screen.getByRole('region', { name: '2 things to look at' })).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Sign out: Old devices' }));
  expect(await screen.findByRole('heading', { name: '1 thing to look at' })).toHaveFocus();
  await userEvent.click(screen.getByRole('button', { name: 'Fix: No second step' }));
  expect(await screen.findByRole('heading', { name: 'Your account is protected' })).toBeVisible();
  const toggle = screen.getByRole('button', { name: 'Solved (2)' });
  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(
    within(screen.getByRole('list', { name: 'Solved' })).getAllByRole('listitem'),
  ).toHaveLength(2);
});

it('keeps an issue that could not be solved, and says why', async () => {
  const onSolve = vi
    .fn<NonNullable<SecurityCheckProps['onSolve']>>()
    .mockRejectedValueOnce(new Error('No connection'));
  render(<Example onSolve={onSolve} />);
  const button = screen.getByRole('button', { name: 'Sign out: Old devices' });
  await userEvent.click(button);
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
  await userEvent.click(button);
  expect(await screen.findByRole('button', { name: 'Solved (1)' })).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});
