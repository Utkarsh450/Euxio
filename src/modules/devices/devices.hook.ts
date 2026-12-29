import { useEffect, useState } from 'react';
import { fetchDevices, logOutDevice, logOutOthers } from './devices.api';
import { deviceName } from './devices.format';
import type { Device, DevicePage } from './devices.types';

/** What is under way: a device by its id, all others, or the next page. */
type Work = { id: string } | 'others' | 'more' | null;

interface Loaded extends DevicePage {
  /** When the list arrived, for "2 hours ago". */
  at: number;
}

const load = async (cursor?: string): Promise<Loaded> => ({
  ...(await fetchDevices(cursor)),
  at: Date.now(),
});

/** The devices of the person who is logged in, page by page. */
export function useDevices() {
  const [list, setList] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [work, setWork] = useState<Work>(null);
  /** What happened, for everyone who can not see the list change. */
  const [message, setMessage] = useState('');

  useEffect(() => {
    let left = false;
    load().then(
      (first) => !left && setList(first),
      () => !left && setFailed(true),
    );
    return () => {
      left = true;
    };
  }, []);

  /** One thing at a time, so no answer overwrites a newer one. */
  async function run(next: Exclude<Work, null>, task: () => Promise<string>) {
    if (work) return;
    setWork(next);
    setMessage('');
    try {
      setMessage(await task());
    } catch {
      setMessage('That didn’t work. Please try again.');
    }
    setWork(null);
  }

  return {
    list,
    failed,
    work,
    message,
    retry: async () => {
      setFailed(false);
      try {
        setList(await load());
      } catch {
        setFailed(true);
      }
    },
    more: async () =>
      run('more', async () => {
        if (!list?.next) return '';
        const page = await load(list.next);
        const known = new Set(list.devices.map(({ id }) => id));
        const fresh = page.devices.filter(({ id }) => !known.has(id));
        setList({ ...page, devices: [...list.devices, ...fresh] });
        return `${fresh.length} more shown.`;
      }),
    logOut: async (device: Device) =>
      run({ id: device.id }, async () => {
        await logOutDevice(device.id);
        setList(
          (now) => now && { ...now, devices: now.devices.filter(({ id }) => id !== device.id) },
        );
        return `${deviceName(device)} is logged out.`;
      }),
    logOutOthers: async () =>
      run('others', async () => {
        await logOutOthers();
        // This device may have been on a later page.
        setList(await load());
        return 'All other devices are logged out.';
      }),
  };
}
