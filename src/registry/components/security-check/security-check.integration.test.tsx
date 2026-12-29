import { render, screen, waitFor } from '@testing-library/react';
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
  expect(await screen.findByRole('region', { name: '1 thing to look at' })).toBeVisible();
  // The keyboard is already on the next one.
  expect(screen.getByRole('button', { name: 'Fix: No second step' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(await screen.findByRole('region', { name: 'Your account is protected' })).toBeVisible();
  expect(screen.getByText('2 of 2')).toBeVisible();
  expect(screen.getAllByText('Done')).toHaveLength(2);
  expect(screen.queryByRole('button')).toBeNull();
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
  expect(await screen.findByText('1 of 2')).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
});
