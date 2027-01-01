import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, expect, it, vi } from 'vitest';
// oxlint-disable-next-line no-restricted-imports -- only tests log someone in by hand
import { useAccountStore } from '@/modules/user/account/account.store';
import { fetchErrors, removeError, sendReport } from './error-reports.api';
import { forgetSent, reportError } from './error-reports.send';
import type { KnownError } from './error-reports.types';
import { ErrorsPage } from '.';

vi.mock(import('./error-reports.api'), () => ({
  fetchErrors: vi.fn<typeof fetchErrors>(),
  removeError: vi.fn<typeof removeError>(),
  sendReport: vi.fn<typeof sendReport>(),
}));

const known = (id: string): KnownError => ({
  id,
  source: 'website',
  message: `Problem ${id}`,
  stack: 'at dock.js',
  path: '/components/dock',
  device: 'Safari, iPhone',
  times: 3,
  lastSeenAt: new Date().toISOString(),
});
const logIn = (isAdmin: boolean) =>
  useAccountStore.setState({
    status: 'in',
    user: { id: 'grace', name: 'Grace', email: 'grace@example.com', avatarUrl: null, isAdmin },
  });

beforeEach(() => {
  vi.resetAllMocks();
  forgetSent();
  logIn(true);
  vi.mocked(sendReport).mockResolvedValue();
});

it('sends each problem once, and stops after five', () => {
  reportError(new Error('Same'), true);
  reportError(new Error('Same'), true);
  expect(sendReport).toHaveBeenCalledTimes(1);
  for (let at = 0; at < 9; at += 1) reportError(new Error(`Number ${at}`), true);
  expect(sendReport).toHaveBeenCalledTimes(5);
});

it('sends nothing while we develop', () => {
  reportError(new Error('Mine'));
  expect(sendReport).not.toHaveBeenCalled();
});

it('shows the admin what broke, loads more, and removes what is fixed', async () => {
  vi.mocked(fetchErrors)
    .mockResolvedValueOnce({ errors: [known('a'), known('b')], next: 'later' })
    .mockResolvedValueOnce({ errors: [known('b'), known('c')], next: null });
  vi.mocked(removeError).mockResolvedValue();
  const user = userEvent.setup();
  const { container } = render(<ErrorsPage />);
  expect(await screen.findByText('Problem a')).toBeVisible();
  expect(screen.getAllByText('3 times')).toHaveLength(2);
  expect((await axe.run(container)).violations).toEqual([]);
  await user.click(screen.getByRole('button', { name: 'Show more' }));
  expect(await screen.findByText('Problem c')).toBeVisible();
  // It happened again meanwhile, and still appears once.
  expect(screen.getAllByText('Problem b')).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Fixed: Problem a' }));
  await waitFor(() => expect(screen.queryByText('Problem a')).toBeNull());
  expect(screen.getByRole('heading', { name: 'Errors' })).toHaveFocus();
});

it('keeps a row that could not be removed', async () => {
  vi.mocked(fetchErrors).mockResolvedValue({ errors: [known('a')], next: null });
  vi.mocked(removeError).mockRejectedValue(new Error('Offline'));
  render(<ErrorsPage />);
  const button = await screen.findByRole('button', { name: 'Fixed: Problem a' });
  await userEvent.click(button);
  expect(await screen.findByText('That didn’t work. Please try again.')).toBeVisible();
  expect(button).toBeEnabled();
});

it('says when nothing is broken, and offers to try again when it did not load', async () => {
  vi.mocked(fetchErrors)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce({ errors: [], next: null });
  render(<ErrorsPage />);
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Nothing is broken')).toBeVisible();
});

it('shows it to nobody else', () => {
  logIn(false);
  render(<ErrorsPage />);
  expect(screen.getByText('Only the admin can see this page.')).toBeVisible();
  expect(fetchErrors).not.toHaveBeenCalled();
});
