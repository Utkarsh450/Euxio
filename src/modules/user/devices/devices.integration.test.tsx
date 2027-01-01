import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAccountId } from '@/modules/user/account';
import { fetchDevices, logOutDevice, logOutOthers } from './devices.api';
import type { Device } from './devices.types';
import { Devices } from '.';

vi.mock(import('@/modules/user/account'), async (load) => ({
  ...(await load()),
  useAccountId: vi.fn<typeof useAccountId>(),
}));
vi.mock(import('./devices.api'), async (load) => ({
  ...(await load()),
  fetchDevices: vi.fn<typeof fetchDevices>(),
  logOutDevice: vi.fn<typeof logOutDevice>(),
  logOutOthers: vi.fn<typeof logOutOthers>(),
}));

const make = (id: string, more: Partial<Device>): Device => ({
  id,
  browser: 'Chrome',
  system: 'Mac',
  kind: 'computer',
  current: false,
  createdAt: '2026-12-20T12:00:00Z',
  lastSeenAt: '2026-12-20T12:00:00Z',
  ...more,
});
const mac = make('1', { current: true });
const phone = make('2', { browser: 'Safari', system: 'iPhone', kind: 'phone' });
const old = make('3', { browser: 'Firefox', system: 'Windows' });

const open = () =>
  render(
    <MemoryRouter>
      <Devices />
    </MemoryRouter>,
  );
const rows = () => within(screen.getByRole('list')).getAllByRole('listitem');

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(useAccountId).mockReturnValue('ada');
});

it('leads visitors to the login and asks nothing', () => {
  vi.mocked(useAccountId).mockReturnValue(null);
  open();
  expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
  expect(fetchDevices).not.toHaveBeenCalled();
});

it('shows the devices, and which one this is', async () => {
  vi.mocked(fetchDevices).mockResolvedValue({ devices: [mac, phone], next: null });
  const { container } = open();
  expect(screen.getByText('Loading your devices')).toBeInTheDocument();
  await screen.findByRole('list', { name: 'Your devices' });
  expect(rows()[0]).toHaveTextContent('Chrome on MacThis deviceActive now');
  expect(within(rows()[0] ?? container).queryByRole('button')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
});

it('logs one device out, says so, and keeps the keyboard in the list', async () => {
  vi.mocked(fetchDevices).mockResolvedValue({ devices: [mac, phone], next: null });
  vi.mocked(logOutDevice).mockResolvedValue();
  open();
  await userEvent.click(await screen.findByRole('button', { name: 'Log out Safari on iPhone' }));
  expect(logOutDevice).toHaveBeenCalledExactlyOnceWith('2');
  expect(await screen.findByText('Safari on iPhone is logged out.')).toBeInTheDocument();
  expect(rows()).toHaveLength(1);
  await waitFor(() => expect(screen.getByRole('list')).toHaveFocus());
  expect(screen.queryByRole('button', { name: 'Log out all other devices' })).toBeNull();
});

it('adds the next page and shows nothing twice', async () => {
  vi.mocked(fetchDevices).mockResolvedValueOnce({ devices: [mac, phone], next: 'place' });
  vi.mocked(fetchDevices).mockResolvedValueOnce({ devices: [phone, old], next: null });
  open();
  await userEvent.click(await screen.findByRole('button', { name: 'Show more' }));
  expect(fetchDevices).toHaveBeenLastCalledWith('place');
  await waitFor(() => expect(rows()).toHaveLength(3));
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
});

it('logs out all the others and reads the list again', async () => {
  vi.mocked(fetchDevices).mockResolvedValueOnce({ devices: [phone, old], next: 'place' });
  vi.mocked(fetchDevices).mockResolvedValueOnce({ devices: [mac], next: null });
  vi.mocked(logOutOthers).mockResolvedValue();
  open();
  await userEvent.click(await screen.findByRole('button', { name: 'Log out all other devices' }));
  expect(await screen.findByText('All other devices are logged out.')).toBeInTheDocument();
  expect(rows()).toHaveLength(1);
  expect(rows()[0]).toHaveTextContent('This device');
});

it('keeps the device in the list when logging it out fails', async () => {
  vi.mocked(fetchDevices).mockResolvedValue({ devices: [mac, phone], next: null });
  vi.mocked(logOutDevice).mockRejectedValue(new Error('offline'));
  open();
  await userEvent.click(await screen.findByRole('button', { name: 'Log out Safari on iPhone' }));
  expect(await screen.findByText(/didn’t work/)).toBeInTheDocument();
  expect(rows()).toHaveLength(2);
});

it('can try again after a failure', async () => {
  vi.mocked(fetchDevices).mockRejectedValueOnce(new Error('offline'));
  vi.mocked(fetchDevices).mockResolvedValueOnce({ devices: [mac], next: null });
  open();
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('list', { name: 'Your devices' })).toBeInTheDocument();
});
