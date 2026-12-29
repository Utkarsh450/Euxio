import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import {
  ResponseError,
  useAccountCheck,
  useAccountId,
  useAccountName,
  useIsAdmin,
  useIsLoggedIn,
  useOpenLogin,
} from '@/modules/account';
import { fetchOwn, fetchWaiting, sendDecision, sendRequest } from './requests.api';
import { PictureError, preparePicture } from './requests.picture';
import { useReviewStore } from './review.store';
import { Requests, ReviewPage } from '.';

const openLogin = vi.fn<() => void>();
vi.mock(import('@/modules/account'), async (load) => ({
  ...(await load()),
  apiUrl: 'http://api.test',
}));
// Also for the gate in front of the approvals, which lives in the account module.
vi.mock(import('../account/account.hook'), async (load) => ({
  ...(await load()),
  useAccountCheck: vi.fn<typeof useAccountCheck>(),
  useAccountId: vi.fn<typeof useAccountId>(),
  useAccountName: vi.fn<typeof useAccountName>(),
  useIsAdmin: vi.fn<typeof useIsAdmin>(),
  useIsLoggedIn: vi.fn<typeof useIsLoggedIn>(),
  useOpenLogin: vi.fn<typeof useOpenLogin>(),
}));
vi.mock(import('./requests.api'), async (load) => ({
  ...(await load()),
  fetchOwn: vi.fn<typeof fetchOwn>(),
  fetchWaiting: vi.fn<typeof fetchWaiting>(),
  sendDecision: vi.fn<typeof sendDecision>(),
  sendRequest: vi.fn<typeof sendRequest>(),
}));
// The browser tests make real pictures. Here there is no canvas.
vi.mock(import('./requests.picture'), async (load) => ({
  ...(await load()),
  preparePicture: vi.fn<typeof preparePicture>(),
}));

const ready = { type: 'image/webp', data: 'AAAA', preview: 'data:image/webp;base64,AAAA' } as const;
const file = new File(['x'], 'clock.png', { type: 'image/png' });

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(useOpenLogin).mockReturnValue(openLogin);
  useReviewStore.setState({ waiting: null, failed: false });
  vi.mocked(useAccountId).mockReturnValue('ada');
  vi.mocked(useAccountName).mockReturnValue('Ada Lovelace');
  vi.mocked(useIsLoggedIn).mockReturnValue(true);
  vi.mocked(useIsAdmin).mockReturnValue(false);
  vi.mocked(fetchOwn).mockResolvedValue([]);
  vi.mocked(preparePicture).mockResolvedValue(ready);
  vi.mocked(sendRequest).mockResolvedValue();
});

const open = () =>
  render(
    <MemoryRouter>
      <Requests />
    </MemoryRouter>,
  );
const field = (name: RegExp | string) => screen.getByLabelText(name);
async function fill() {
  await userEvent.upload(field('Picture of the design'), file);
  await userEvent.type(field('Name'), 'Glass clock');
  await userEvent.type(field('Address'), 'ada.design');
  await userEvent.type(field('What makes it special?'), 'The light moves with time');
  await userEvent.click(field(/^I made this/));
}
const send = async () => userEvent.click(screen.getByRole('button', { name: /send/i }));

it('sends a complete request, empties the form and shows it in the list', async () => {
  const { container } = open();
  await fill();
  expect(screen.getByAltText('What you chose')).toBeVisible();
  vi.mocked(fetchOwn).mockResolvedValue([
    { slug: 'a', title: 'Glass clock', status: 'pending', reason: null },
    { slug: 'b', title: 'Old one', status: 'declined', reason: 'Too small' },
  ]);
  await send();
  expect(await screen.findByText(/^Thank you/)).toBeVisible();
  expect(vi.mocked(sendRequest).mock.calls[0]?.[0]).toMatchObject({
    url: 'ada.design',
    maker: 'Ada Lovelace',
  });
  expect(field('Name')).toHaveValue('');
  expect(await screen.findByText('We’re looking at it')).toBeVisible();
  expect(screen.getByText('Too small')).toBeVisible();
  // The next design is probably by the same person.
  expect(field('Your name or studio')).toHaveValue('Ada Lovelace');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('explains what is missing and goes to the first of it', async () => {
  open();
  await userEvent.upload(field('Picture of the design'), file);
  await send();
  expect(field('Name')).toHaveFocus();
  expect(field('Name')).toHaveAccessibleDescription('Use 2 to 60 characters.');
  expect(field('Address')).toBeInvalid();
  expect(sendRequest).not.toHaveBeenCalled();
  await userEvent.type(field('Name'), 'Cl');
  expect(field('Name')).toBeValid();
});

it('says when a file is no picture', async () => {
  open();
  vi.mocked(preparePicture).mockRejectedValue(new PictureError('Not a picture.'));
  await userEvent.upload(field('Picture of the design'), file);
  expect(await screen.findByText('Not a picture.')).toBeVisible();
});

it('asks for the login only at the end, and loses nothing', async () => {
  vi.mocked(useIsLoggedIn).mockReturnValue(false);
  vi.mocked(useAccountId).mockReturnValue(null);
  const { rerender } = open();
  await fill();
  await userEvent.click(screen.getByRole('button', { name: 'Log in and send' }));
  expect(openLogin).toHaveBeenCalledOnce();
  expect(sendRequest).not.toHaveBeenCalled();
  vi.mocked(useIsLoggedIn).mockReturnValue(true);
  rerender(
    <MemoryRouter>
      <Requests />
    </MemoryRouter>,
  );
  expect(field('Name')).toHaveValue('Glass clock');
  await send();
  expect(sendRequest).toHaveBeenCalledOnce();
});

it('keeps the text when the server says no', async () => {
  vi.mocked(sendRequest).mockRejectedValue(new ResponseError(409, 'already_here'));
  open();
  await fill();
  await send();
  expect(await screen.findByText(/already here/)).toBeVisible();
  expect(field('Name')).toHaveValue('Glass clock');
});

const make = (slug: string, title: string) => ({
  slug,
  title,
  url: 'https://ada.design',
  idea: 'The light moves',
  by: 'Ada',
  byUrl: null,
});

it('shows how the design will look while you write', async () => {
  open();
  const preview = screen.getByText('How it will look').parentElement;
  await userEvent.type(field('Name'), 'Glass clock');
  await userEvent.clear(field('Your name or studio'));
  await userEvent.type(field('Your name or studio'), 'Ada Studio');
  expect(preview).toHaveTextContent('Glass clock');
  expect(preview).toHaveTextContent('By Ada Studio');
});

it('refuses a social link that is none', async () => {
  open();
  await fill();
  await userEvent.type(field('Social link (optional)'), 'ada');
  await send();
  expect(field('Social link (optional)')).toHaveFocus();
  expect(sendRequest).not.toHaveBeenCalled();
});

it('offers to try again when your requests did not load', async () => {
  vi.mocked(fetchOwn).mockRejectedValueOnce(new Error('offline'));
  open();
  expect(await screen.findByText('Your requests didn’t load')).toBeVisible();
  vi.mocked(fetchOwn).mockResolvedValue([
    { slug: 'a', title: 'Glass clock', status: 'approved', reason: null },
  ]);
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('On the website')).toBeVisible();
});

const review = () => screen.getByRole('region', { name: 'Approvals' });

it('lets an admin approve, or decline with a reason', async () => {
  vi.mocked(useIsAdmin).mockReturnValue(true);
  vi.mocked(fetchWaiting).mockResolvedValue([make('a', 'Clock'), make('b', 'Lamp')]);
  vi.mocked(sendDecision).mockResolvedValue();
  const { container } = render(<ReviewPage />);
  expect(review()).toHaveAttribute('aria-busy', 'true');
  await userEvent.click(await screen.findByRole('button', { name: 'Approve Clock' }));
  expect(sendDecision).toHaveBeenLastCalledWith('a', undefined);
  expect(await screen.findByText('Clock is now under Inspirational.')).toBeVisible();
  await waitFor(() => expect(within(review()).getAllByRole('listitem')).toHaveLength(1));

  await userEvent.click(screen.getByRole('button', { name: 'Decline Lamp' }));
  expect(field('Why not this time?')).toHaveFocus();
  await userEvent.click(screen.getByRole('button', { name: 'Send answer' }));
  expect(screen.getByText(/^Say why/)).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.type(field('Why not this time?'), 'Too small');
  await userEvent.click(screen.getByRole('button', { name: 'Send answer' }));
  expect(sendDecision).toHaveBeenLastCalledWith('b', 'Too small');
  expect(await screen.findByText('Nothing is waiting')).toBeVisible();
});

it('offers to try again when the approvals did not load', async () => {
  vi.mocked(useIsAdmin).mockReturnValue(true);
  vi.mocked(fetchWaiting).mockRejectedValueOnce(new Error('offline')).mockResolvedValue([]);
  render(<ReviewPage />);
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Nothing is waiting')).toBeVisible();
});

it('shows the same skeleton while it is not clear who is here, or a way to ask again', async () => {
  vi.mocked(useAccountId).mockReturnValue(undefined);
  const retry = vi.fn<() => void>();
  vi.mocked(useAccountCheck).mockReturnValue({ failed: false, retry });
  const { container, rerender } = render(<ReviewPage />);
  expect(review()).toHaveAttribute('aria-busy', 'true');
  expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  expect(fetchWaiting).not.toHaveBeenCalled();
  vi.mocked(useAccountCheck).mockReturnValue({ failed: true, retry });
  rerender(<ReviewPage />);
  expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t check who you are');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledOnce();
});

it('shows the approvals to nobody else', () => {
  render(<ReviewPage />);
  expect(screen.getByText('Only the admin can see this page.')).toBeVisible();
  expect(fetchWaiting).not.toHaveBeenCalled();
});

it('lets people share a design that was approved, and no other', async () => {
  vi.mocked(fetchOwn).mockResolvedValue([
    { slug: 'glass-clock', title: 'Glass clock', status: 'approved', reason: null },
    { slug: 'lamp', title: 'Lamp', status: 'pending', reason: null },
  ]);
  const user = userEvent.setup();
  open();
  await user.click(await screen.findByRole('button', { name: 'Copy link to Glass clock' }));
  const link = `${window.location.origin}/inspirational/?design=glass-clock`;
  expect(await navigator.clipboard.readText()).toBe(link);
  const post = screen.getByRole('link', { name: /^Share on X: Glass clock/ }).getAttribute('href');
  expect(new URL(post ?? '').searchParams.get('url')).toBe(link);
  expect(screen.queryByRole('button', { name: 'Copy link to Lamp' })).toBeNull();
});
