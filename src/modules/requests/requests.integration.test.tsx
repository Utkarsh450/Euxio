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
import { fetchWaiting, sendDecision, sendRequest } from './requests.api';
import { PictureError, preparePicture } from './requests.picture';
import { prepareVideo } from './requests.video';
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
  fetchWaiting: vi.fn<typeof fetchWaiting>(),
  sendDecision: vi.fn<typeof sendDecision>(),
  sendRequest: vi.fn<typeof sendRequest>(),
}));
// The browser tests make real pictures. Here there is no canvas.
vi.mock(import('./requests.picture'), async (load) => ({
  ...(await load()),
  preparePicture: vi.fn<typeof preparePicture>(),
}));

vi.mock(import('./requests.video'), async (load) => ({
  ...(await load()),
  prepareVideo: vi.fn<typeof prepareVideo>(),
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
  await userEvent.upload(field('Picture or video of the design'), file);
  await userEvent.type(field('Name'), 'Glass clock');
  await userEvent.click(field(/^I made this/));
}
const send = async () => userEvent.click(screen.getByRole('button', { name: /send/i }));

it('sends a complete request, empties the form and says thank you', async () => {
  const { container } = open();
  await fill();
  expect(screen.getByAltText('What you chose')).toBeVisible();
  await send();
  expect(await screen.findByText(/^Thank you/)).toBeVisible();
  expect(vi.mocked(sendRequest).mock.calls[0]?.[0]).toMatchObject({
    title: 'Glass clock',
    maker: 'Ada Lovelace',
  });
  expect(field('Name')).toHaveValue('');
  // Only the form is here, without a list of what people sent before.
  expect(screen.queryByText('Your requests')).toBeNull();
  // The next design is probably by the same person.
  expect(field('Your name or studio')).toHaveValue('Ada Lovelace');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('explains what is missing and goes to the first of it', async () => {
  open();
  await userEvent.upload(field('Picture or video of the design'), file);
  await send();
  expect(field('Name')).toHaveFocus();
  expect(field('Name')).toHaveAccessibleDescription('Use 2 to 60 characters.');
  expect(sendRequest).not.toHaveBeenCalled();
  await userEvent.type(field('Name'), 'Cl');
  expect(field('Name')).toBeValid();
});

it('says when a file is no picture', async () => {
  open();
  vi.mocked(preparePicture).mockRejectedValue(new PictureError('Not a picture.'));
  await userEvent.upload(field('Picture or video of the design'), file);
  expect(await screen.findByText('Not a picture.')).toBeVisible();
});

it('takes a video, and shows how it will move', async () => {
  const video = { type: 'video/mp4', data: 'BBBB', preview: 'data:video/mp4;base64,BBBB' } as const;
  vi.mocked(prepareVideo).mockResolvedValue({ ...ready, video });
  const { container } = open();
  await fill();
  await userEvent.upload(
    field('Picture or video of the design'),
    new File(['x'], 'clock.mov', { type: 'video/quicktime' }),
  );
  expect(container.querySelector('video')?.src).toBe(video.preview);
  await send();
  expect(vi.mocked(sendRequest).mock.calls[0]?.[1]).toMatchObject({ video });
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
  vi.mocked(sendRequest).mockRejectedValue(new ResponseError(409, 'too_many_requests_waiting'));
  open();
  await fill();
  await send();
  expect(await screen.findByText(/requests are waiting/)).toBeVisible();
  expect(field('Name')).toHaveValue('Glass clock');
});

const make = (slug: string, title: string) => ({
  slug,
  title,
  url: null,
  idea: null,
  by: 'Ada',
  byUrl: null,
  hasVideo: false,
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
