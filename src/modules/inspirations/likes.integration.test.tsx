import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  ResponseError,
  useAccountId,
  useIsAdmin,
  useIsLoggedIn,
  useOpenLogin,
} from '@/modules/account';
import { CommunityCard } from './community-card.component';
import {
  changeDesign,
  deleteDesign,
  fetchDesign,
  fetchDesigns,
  fetchLiked,
  fetchTeam,
  sendLike,
  sendViews,
} from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';
import { countWhenSeen } from './inspirations.views';
import { Inspirations, InspirationalTab } from '.';

const openLogin = vi.fn<() => void>();
vi.mock(import('@/modules/account'), async (load) => ({
  ...(await load()),
  apiUrl: 'http://api.test',
  useAccountId: vi.fn<typeof useAccountId>(),
  useIsAdmin: vi.fn<typeof useIsAdmin>(),
  useIsLoggedIn: vi.fn<typeof useIsLoggedIn>(),
  useOpenLogin: vi.fn<typeof useOpenLogin>(),
}));
vi.mock(import('./inspirations.api'), async (load) => ({
  ...(await load()),
  changeDesign: vi.fn<typeof changeDesign>(),
  deleteDesign: vi.fn<typeof deleteDesign>(),
  fetchDesign: vi.fn<typeof fetchDesign>(),
  fetchDesigns: vi.fn<typeof fetchDesigns>(),
  fetchLiked: vi.fn<typeof fetchLiked>(),
  fetchTeam: vi.fn<typeof fetchTeam>(),
  sendLike: vi.fn<typeof sendLike>(),
  sendViews: vi.fn<typeof sendViews>(),
}));

const make = (at: number) => ({
  slug: `made-${at}`,
  title: `Made ${at}`,
  url: `https://ada.design/${at}`,
  idea: 'The light moves',
  by: 'Ada',
  byUrl: null,
  hasVideo: false,
  likes: 3,
  views: 1200,
});

beforeEach(() => {
  vi.resetAllMocks();
  useInspirationsStore.setState({
    counts: {},
    liked: [],
    designs: [],
    next: null,
    editing: null,
    changed: {},
  });
  vi.mocked(useOpenLogin).mockReturnValue(openLogin);
  vi.mocked(useAccountId).mockReturnValue('ada');
  vi.mocked(useIsLoggedIn).mockReturnValue(true);
  vi.mocked(fetchLiked).mockResolvedValue([]);
  vi.mocked(fetchTeam).mockResolvedValue([{ slug: 'cue', likes: 1, views: 1 }]);
  vi.mocked(fetchDesigns).mockResolvedValue({ designs: [make(1)], next: null });
  vi.mocked(sendViews).mockResolvedValue();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const open = async (page = <Inspirations />, address = '/') => {
  const view = render(<MemoryRouter initialEntries={[address]}>{page}</MemoryRouter>);
  await screen.findByRole('link', { name: /^Made 1/ });
  return view;
};
const heart = (title = 'Made 1') =>
  screen.getByRole('button', { name: new RegExp(`^Like ${title}`) });

it('shows how often each design was seen and liked', async () => {
  const { container } = await open();
  expect(screen.getByText('Seen 1200 times')).toBeInTheDocument();
  expect(screen.getByText('Seen once')).toBeInTheDocument();
  expect(heart()).toHaveTextContent('3');
  expect(screen.getByText('By Ada')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
});

it('likes at once, and keeps the count of the server', async () => {
  await open();
  vi.mocked(sendLike).mockResolvedValue(8);
  await userEvent.click(heart());
  expect(heart()).toHaveAttribute('aria-pressed', 'true');
  await waitFor(() => expect(heart()).toHaveTextContent('8'));
  expect(sendLike).toHaveBeenCalledExactlyOnceWith('made-1', true);
});

it('sends only the last wish of many quick clicks', async () => {
  await open();
  const answers: ((likes: number) => void)[] = [];
  vi.mocked(sendLike).mockReturnValueOnce(new Promise((resolve) => answers.push(resolve)));
  for (let click = 0; click < 5; click += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one click after another
    await userEvent.click(heart());
  }
  await act(async () => answers[0]?.(4));
  expect(heart()).toHaveAttribute('aria-pressed', 'true');
  expect(heart()).toHaveTextContent('4');
  expect(sendLike).toHaveBeenCalledOnce();
});

it('takes the like back when it could not be saved, and says so', async () => {
  await open();
  vi.mocked(sendLike).mockRejectedValue(new Error('Offline'));
  await userEvent.click(heart());
  expect(await screen.findByText('Not saved. Try again.')).toBeVisible();
  expect(heart()).toHaveAttribute('aria-pressed', 'false');
  expect(heart()).toHaveTextContent('3');
});

it('asks for the login before a like', async () => {
  vi.mocked(useIsLoggedIn).mockReturnValue(false);
  vi.mocked(useAccountId).mockReturnValue(null);
  await open();
  await userEvent.click(heart());
  expect(openLogin).toHaveBeenCalledOnce();
  expect(sendLike).not.toHaveBeenCalled();
});

it('loads more, without showing one twice, and can try again', async () => {
  vi.mocked(fetchDesigns).mockResolvedValueOnce({ designs: [make(1)], next: 'place' });
  await open();
  vi.mocked(fetchDesigns).mockRejectedValueOnce(new Error('Offline'));
  await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
  expect(await screen.findByText(/didn’t load/)).toBeVisible();
  vi.mocked(fetchDesigns).mockResolvedValueOnce({ designs: [make(1), make(2)], next: null });
  await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
  expect(await screen.findByRole('link', { name: /^Made 2/ })).toBeVisible();
  expect(screen.getAllByRole('link', { name: /^Made 1/ })).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
});

it('fills the tab of the home page with six designs, the newest first', async () => {
  await open(<InspirationalTab />);
  const cards = screen.getAllByRole('listitem');
  expect(cards).toHaveLength(6);
  expect(cards[0]).toHaveTextContent('Made 1');
  expect(screen.getByRole('link', { name: 'See all designs' })).toHaveAttribute(
    'href',
    '/inspirational',
  );
});

it('counts a card only after a second in view, and sends a row together', async () => {
  vi.useFakeTimers();
  const see: ((isIntersecting: boolean) => void)[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(tell: (entries: { isIntersecting: boolean }[]) => void) {
        see.push((isIntersecting) => tell([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    },
  );
  for (const slug of ['view-a', 'view-b', 'view-c']) countWhenSeen(document.body, slug);
  see[0]?.(true);
  see[1]?.(true);
  see[2]?.(true);
  await vi.advanceTimersByTimeAsync(500);
  // Scrolled past.
  see[2]?.(false);
  await vi.advanceTimersByTimeAsync(3000);
  expect(sendViews).toHaveBeenCalledExactlyOnceWith(['view-a', 'view-b']);
});

it('shows a shared design above everything else', async () => {
  vi.mocked(fetchDesign).mockResolvedValue(make(7));
  await open(<Inspirations />, '/inspirational/?design=made-7');
  const shared = await screen.findByRole('region', { name: 'Shared with you' });
  expect(within(shared).getByRole('link', { name: /^Made 7/ })).toBeVisible();
  expect(within(shared).getByRole('button', { name: /^Like Made 7/ })).toHaveTextContent('3');
  expect(fetchDesign).toHaveBeenCalledExactlyOnceWith('made-7');
});

it('says when a shared design is gone, and stays quiet when nobody answers', async () => {
  vi.mocked(fetchDesign).mockRejectedValueOnce(new ResponseError(404, 'no_such_design'));
  const { unmount } = await open(<Inspirations />, '/inspirational/?design=made-9');
  expect(await screen.findByText(/no longer here/)).toBeVisible();
  unmount();
  vi.mocked(fetchDesign).mockRejectedValueOnce(new Error('Offline'));
  await open(<Inspirations />, '/inspirational/?design=made-9');
  expect(screen.queryByRole('region', { name: 'Shared with you' })).toBeNull();
});

it('plays a video with its button, and only then loads it', async () => {
  const { container } = render(
    <MemoryRouter>
      <ul>
        <CommunityCard design={{ ...make(1), url: null, idea: null, hasVideo: true }} />
        <CommunityCard design={make(2)} />
      </ul>
    </MemoryRouter>,
  );
  expect(container.querySelector('video')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Play the video of Made 2' })).toBeNull();
  // With the keyboard: a mouse on the card plays it already.
  screen.getByRole('button', { name: 'Play the video of Made 1' }).focus();
  await userEvent.keyboard('{Enter}');
  expect(container.querySelector('video')?.src).toContain('/inspirations/made-1/video');
  await userEvent.keyboard('{Enter}');
  expect(container.querySelector('video')).toBeNull();
  await userEvent.hover(screen.getByText('Made 1'));
  // When it can't be played, the picture stays.
  fireEvent.error(container.querySelector('video') ?? container);
  expect(container.querySelector('video')).toBeNull();
  expect(screen.getByRole('button', { name: 'Play the video of Made 1' })).toBeVisible();
});

it('leads nowhere without an address, but still to its maker', () => {
  const design = { ...make(1), url: null, idea: null, byUrl: 'https://social.design/@ada' };
  render(
    <ul>
      <CommunityCard design={design} />
    </ul>,
  );
  expect(screen.getByText('Made 1')).toBeVisible();
  const [link, ...others] = screen.getAllByRole('link');
  expect(link).toHaveAttribute('href', 'https://social.design/@ada');
  expect(others).toEqual([]);
});

const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
const edit = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name: `Edit ${name}` }));

it('lets only an admin edit, and shows the change at once', async () => {
  const { unmount } = await open(<Inspirations />);
  expect(await screen.findByText('Made 1')).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Edit/ })).toBeNull();
  unmount();

  vi.mocked(useIsAdmin).mockReturnValue(true);
  await open(<Inspirations />);
  // Our own picks live in the code.
  expect(screen.queryByRole('button', { name: 'Edit Cue' })).toBeNull();
  await edit('Made 1');
  const dialog = await screen.findByRole('dialog', { name: 'Edit design' });
  const name = within(dialog).getByLabelText('Name');
  await userEvent.clear(name);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  expect(name).toHaveFocus();
  expect(changeDesign).not.toHaveBeenCalled();
  await userEvent.type(name, 'New name');
  await userEvent.type(within(dialog).getByLabelText(/^Their social link/), 'x.com/ada');
  expect((await axe.run(dialog)).violations).toEqual([]);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('New name')).toBeVisible();
  expect(changeDesign).toHaveBeenCalledWith(
    'made-1',
    expect.objectContaining({ title: 'New name', byUrl: 'https://x.com/ada' }),
  );
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('deletes only after a second question, and says when it did not work', async () => {
  vi.mocked(useIsAdmin).mockReturnValue(true);
  vi.mocked(deleteDesign).mockRejectedValueOnce(new ResponseError(500));
  await open(<Inspirations />);
  await edit('Made 1');
  await press('Delete');
  expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus();
  expect(deleteDesign).not.toHaveBeenCalled();
  await press('Delete');
  expect(await screen.findByText(/That didn’t work/)).toBeVisible();
  await press('Delete');
  await waitFor(() => expect(screen.queryByText('Made 1')).toBeNull());
  expect(deleteDesign).toHaveBeenCalledWith('made-1');
});
