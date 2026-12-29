import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PassportCheck } from './passport-check.component';
import type { PassportCheckProps } from './passport-check.types';

const person = {
  surname: 'Okafor',
  givenNames: 'Mina',
  born: '14 MAR 1994',
  expires: '09 DEC 2036',
  number: 'U1',
  country: 'Utopia',
  countryCode: 'UTO',
};
const steps = [
  { id: 'id', label: 'Passport' },
  { id: 'face', label: 'Your face' },
];

it('goes through every step, and continues at the end', async () => {
  const onVerify = vi.fn<PassportCheckProps['onVerify']>();
  const onContinue = vi.fn<() => void>();
  const { container } = render(
    <PassportCheck person={person} steps={steps} onVerify={onVerify} onContinue={onContinue} />,
  );
  expect(screen.getByText('0 of 2 verified')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Start: Passport' }));
  const next = await screen.findByRole('button', { name: 'Start: Your face' });
  expect(next).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(onVerify.mock.calls.map(([id]) => id)).toEqual(['id', 'face']);
  expect(await screen.findByText('2 of 2 verified')).toBeVisible();
  const last = await screen.findByRole('button', { name: 'Open your account' });
  expect(last).toHaveFocus();
  await userEvent.click(last);
  expect(onContinue).toHaveBeenCalledOnce();
});

it('says what went wrong, and lets people try the same step again', async () => {
  const onVerify = vi
    .fn<PassportCheckProps['onVerify']>()
    .mockRejectedValueOnce(new Error('Too dark'));
  render(<PassportCheck person={person} steps={steps} onVerify={onVerify} />);
  await userEvent.click(screen.getByRole('button', { name: 'Start: Passport' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Too dark');
  await userEvent.click(screen.getByRole('button', { name: 'Try again: Passport' }));
  expect(await screen.findByText('1 of 2 verified')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('checks one thing at a time, and stops when it leaves the page', async () => {
  let signal: AbortSignal | undefined;
  const onVerify = vi.fn<PassportCheckProps['onVerify']>(async (_id, options) => {
    signal = options.signal;
    await new Promise(() => {});
  });
  const { unmount } = render(<PassportCheck person={person} steps={steps} onVerify={onVerify} />);
  await userEvent.dblClick(screen.getByRole('button', { name: 'Start: Passport' }));
  expect(onVerify).toHaveBeenCalledOnce();
  unmount();
  expect(signal?.aborted).toBe(true);
});
