import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAccountId, useIsLoggedIn } from '@/modules/user/account';
import { SaveButton, SavedList, useSavedSlugs } from '.';
import { sendChanges } from './saved.api';
import { nothingSaved } from './saved.list';
import { useSavedStore } from './saved.store';

vi.mock(import('./saved.api'), () => ({ sendChanges: vi.fn<typeof sendChanges>() }));
vi.mock(import('@/modules/user/account'), async (load) => ({
  ...(await load()),
  useAccountId: vi.fn<typeof useAccountId>(),
  useIsLoggedIn: vi.fn<typeof useIsLoggedIn>(),
}));

/** A pretend account that behaves like the server. */
let account: readonly string[] = [];
const answer: typeof sendChanges = async (changes) => {
  for (const { slug, saved } of changes) {
    const rest = account.filter((other) => other !== slug);
    account = saved ? [slug, ...rest] : rest;
  }
  return account;
};

const person = (id: string | null | undefined) => {
  vi.mocked(useAccountId).mockReturnValue(id);
  vi.mocked(useIsLoggedIn).mockReturnValue(typeof id === 'string');
};

function Page() {
  const slugs = useSavedSlugs();
  return (
    <>
      <p>{`List: ${slugs.join(' ')}`}</p>
      <SaveButton slug="toast" name="Toast" />
      <SavedList />
    </>
  );
}
const open = () => render(<Page />, { wrapper: MemoryRouter });
const button = () => screen.getAllByRole('button', { name: 'Save Toast' })[0] ?? document.body;
const storeInBrowser = (state: object) =>
  localStorage.setItem('saved-components', JSON.stringify({ state, version: 0 }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(sendChanges).mockImplementation(answer);
  localStorage.clear();
  useSavedStore.setState({ ...nothingSaved, failed: false });
  account = [];
});

it('sends nothing without a login, and offers one', async () => {
  person(null);
  open();
  await userEvent.click(button());
  expect(screen.getByText('List: toast')).toBeInTheDocument();
  expect(sendChanges).not.toHaveBeenCalled();
  expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
});

it('joins what this browser and the account have at the first login', async () => {
  account = ['huddle'];
  storeInBrowser({ slugs: ['dock', 'toast'] });
  person('ada');
  const { container } = open();
  expect(await screen.findByText('List: dock toast huddle')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Kept in your account');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('does not bring back what another device removed', async () => {
  account = ['dock'];
  storeInBrowser({ slugs: ['toast', 'dock'], owner: 'ada', changes: [] });
  person('ada');
  open();
  expect(await screen.findByText('List: dock')).toBeInTheDocument();
});

it('sends each click, and ends with the last one when they come quickly', async () => {
  person('ada');
  open();
  await userEvent.click(button());
  await userEvent.click(button());
  await userEvent.click(button());
  await waitFor(() => expect(useSavedStore.getState().changes).toEqual([]));
  expect(account).toEqual(['toast']);
  expect(screen.getByText('List: toast')).toBeInTheDocument();
});

it('keeps changes while the server is away, says so, and sends them later', async () => {
  person('ada');
  open();
  await waitFor(() => expect(sendChanges).toHaveBeenCalled());
  vi.mocked(sendChanges).mockRejectedValue(new Error('offline'));
  await userEvent.click(button());
  expect(await screen.findByText(/only in this browser/)).toBeInTheDocument();
  expect(screen.getByText('List: toast')).toBeInTheDocument();
  const calls = vi.mocked(sendChanges).mock.calls.length;
  await new Promise((done) => {
    setTimeout(done, 100);
  });
  expect(sendChanges).toHaveBeenCalledTimes(calls);
  vi.mocked(sendChanges).mockImplementation(answer);
  act(() => void window.dispatchEvent(new Event('online')));
  expect(await screen.findByText(/Kept in your account/)).toBeInTheDocument();
  expect(account).toEqual(['toast']);
});

it('empties this browser after the logout, but not while the server is only away', async () => {
  storeInBrowser({ slugs: ['toast'], owner: 'ada', changes: [] });
  person(undefined);
  const { rerender } = open();
  expect(await screen.findByText('List: toast')).toBeInTheDocument();
  person(null);
  rerender(<Page />);
  expect(await screen.findByText('List:')).toBeInTheDocument();
  expect(localStorage.getItem('saved-components')).not.toContain('toast');
});
