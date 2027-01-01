import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { endSession, fetchUser, isReachable, leaveFor } from './account.api';
import { useAccountStore } from './account.store';
import { Account, AccountMessage, LoginDialog } from '.';

vi.mock(import('./account.api'), async (load) => ({
  ...(await load()),
  fetchUser: vi.fn<typeof fetchUser>(),
  endSession: vi.fn<typeof endSession>(),
  isReachable: vi.fn<typeof isReachable>(),
  leaveFor: vi.fn<typeof leaveFor>(),
}));

const ada = { id: '1', name: 'Ada', email: 'ada@example.com', avatarUrl: null, isAdmin: false };

function Address() {
  const { pathname, search, hash } = useLocation();
  return <p data-testid="address">{`${pathname}${search}${hash}`}</p>;
}

const open = (address = '/saved') =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Account />
      <AccountMessage />
      <LoginDialog />
      <Address />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.resetAllMocks();
  window.localStorage.clear();
  useAccountStore.setState(useAccountStore.getInitialState());
  vi.stubGlobal('open', openWindow);
  vi.stubGlobal('focus', vi.fn<typeof window.focus>());
});
afterEach(() => vi.unstubAllGlobals());

/** What the page at the end of the Google window does. */
function report(result: string | null) {
  const channel = new BroadcastChannel('account-login');
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a channel has no target
  channel.postMessage(result);
  channel.close();
}

/** Says who is here only when the test tells it to. */
function slowServer() {
  const server: { answer?: (user: typeof ada) => void; fail?: (error: Error) => void } = {};
  const user = new Promise<typeof ada>((resolve, reject) => {
    server.answer = resolve;
    server.fail = reject;
  });
  vi.mocked(fetchUser).mockReturnValue(user);
  return server;
}

const dialog = () => screen.findByRole('dialog', { name: 'Log in to Euxio' });
const google = () => screen.getByRole('button', { name: 'Continue with Google' });
const openWindow = vi.fn<typeof window.open>();

async function openDialog(address?: string) {
  const view = open(address);
  await userEvent.click(screen.getByRole('link', { name: 'Login' }));
  await dialog();
  return view;
}

it('opens the login over the page, and asks nothing before that', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  const { container } = open('/saved?show=all');
  expect(isReachable).not.toHaveBeenCalled();
  expect(fetchUser).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  const login = screen.getByRole('link', { name: 'Login' });
  expect(login).toHaveAttribute('href', expect.stringContaining('returnTo=%2Fsaved%3Fshow%3Dall'));
  await userEvent.click(login);
  expect(await dialog()).toHaveAccessibleDescription(/every device/);
  expect(leaveFor).not.toHaveBeenCalled();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('logs in through a small window, without leaving the page', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  vi.mocked(fetchUser).mockResolvedValue(ada);
  openWindow.mockReturnValue(window);
  await openDialog('/saved?show=all');
  await userEvent.click(google());
  expect(openWindow).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining('returnTo=%2Flogin-done.html'),
    'account-login',
    expect.stringMatching(/^popup,width=480/),
  );
  expect(screen.getByRole('button', { name: 'Waiting for Google…' })).toBeEnabled();
  report('done');
  expect(await screen.findByRole('button', { name: 'Account of Ada' })).toBeInTheDocument();
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(leaveFor).not.toHaveBeenCalled();
  expect(screen.getByTestId('address')).toHaveTextContent('/saved?show=all');
});

it('closes as soon as Google is done, before our server says who it is', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  const server = slowServer();
  openWindow.mockReturnValue(window);
  await openDialog();
  await userEvent.click(google());
  report('done');
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.queryByRole('button', { name: 'Account of Ada' })).not.toBeInTheDocument();
  server.answer?.(ada);
  expect(await screen.findByRole('button', { name: 'Account of Ada' })).toBeInTheDocument();
});

it('says so on the page when our server does not answer after Google', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  const server = slowServer();
  openWindow.mockReturnValue(window);
  await openDialog();
  await userEvent.click(google());
  report('done');
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  server.fail?.(new Error('away'));
  expect(await screen.findByText(/isn’t reachable/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
});

it.each([
  ['is blocked', 1024],
  ['has no room on a phone', 390],
])('uses the whole page when a window %s', async (_, width) => {
  vi.mocked(isReachable).mockResolvedValue(true);
  vi.stubGlobal('innerWidth', width);
  openWindow.mockReturnValue(null);
  await openDialog('/saved');
  await userEvent.click(google());
  expect(leaveFor).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('returnTo=%2Fsaved'));
});

it('explains a problem in the dialog, and lets people try again', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  openWindow.mockReturnValue(window);
  await openDialog();
  await userEvent.click(google());
  report('nonsense');
  report('suspended');
  expect(await screen.findByText(/suspended/)).toBeInTheDocument();
  await userEvent.click(google());
  expect(screen.queryByText(/suspended/)).not.toBeInTheDocument();
  report('cancelled');
  expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeEnabled();
  expect(fetchUser).not.toHaveBeenCalled();
});

it('is ready again when people come back without a result', async () => {
  vi.mocked(isReachable).mockResolvedValue(true);
  openWindow.mockReturnValue(window);
  await openDialog();
  await userEvent.click(google());
  fireEvent.focus(window);
  expect(google()).toBeEnabled();
});

it('says so when the server is not there, and looks again', async () => {
  vi.mocked(isReachable).mockResolvedValueOnce(false).mockResolvedValue(true);
  await openDialog();
  expect(await screen.findByText(/isn’t reachable/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await vi.waitFor(() => expect(google()).toBeEnabled());
  expect(screen.queryByText(/isn’t reachable/)).not.toBeInTheDocument();
  expect(openWindow).not.toHaveBeenCalled();
});

it('shows the person after the login, cleans the address, and logs out', async () => {
  vi.mocked(fetchUser).mockResolvedValue(ada);
  vi.mocked(endSession).mockResolvedValue();
  const { container } = open('/saved?a=1&login=done#top');
  const account = await screen.findByRole('button', { name: 'Account of Ada' });
  expect(screen.getByTestId('address')).toHaveTextContent('/saved?a=1#top');
  await userEvent.click(account);
  expect(screen.getByText('ada@example.com')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.keyboard('{Escape}');
  expect(account).toHaveFocus();
  expect(account).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(account);
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument();
  expect(window.localStorage).toHaveLength(0);
});

it('remembers to ask on the next visit', async () => {
  vi.mocked(fetchUser).mockResolvedValue(ada);
  open('/?login=done').unmount();
  await vi.waitFor(() => expect(useAccountStore.getState().status).toBe('in'));
  useAccountStore.setState(useAccountStore.getInitialState());
  open('/');
  expect(await screen.findByRole('button', { name: 'Account of Ada' })).toBeInTheDocument();
});

it('stays honest when logging out fails', async () => {
  vi.mocked(fetchUser).mockResolvedValue(ada);
  vi.mocked(endSession).mockRejectedValue(new Error('offline'));
  open('/?login=done');
  await userEvent.click(await screen.findByRole('button', { name: 'Account of Ada' }));
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByText(/still logged in/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Account of Ada' })).toBeInTheDocument();
});

it.each([
  ['failed', /didn’t work/],
  ['suspended', /suspended/],
])('explains a login that %s', async (result, text) => {
  open(`/?login=${result}`);
  expect(await screen.findByText(text)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
});

it('says nothing when people cancel the login themselves', () => {
  open('/?login=cancelled');
  for (const alert of screen.getAllByRole('alert')) expect(alert).toBeEmptyDOMElement();
  expect(screen.getByTestId('address')).toHaveTextContent('/');
});

it('knows when our server did not say who is here, until it does', async () => {
  vi.mocked(fetchUser).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(ada);
  const { check } = useAccountStore.getState();
  await check();
  expect(useAccountStore.getState()).toMatchObject({ unreachable: true, user: null });
  const again = check();
  expect(useAccountStore.getState()).toMatchObject({ unreachable: false, status: 'checking' });
  await again;
  expect(useAccountStore.getState()).toMatchObject({ unreachable: false, user: ada });
});
