import { accountRequest, ResponseError } from '@/modules/user/account';
import type { Device, DeviceKind, DevicePage } from './devices.types';

const kinds: readonly DeviceKind[] = ['computer', 'phone', 'tablet'];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const textOrNull = (value: unknown) => (typeof value === 'string' ? value : null);
const isTime = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

function readOne(value: unknown): Device[] {
  if (!isRecord(value)) return [];
  const { id, browser, system, kind, current, createdAt, lastSeenAt } = value;
  if (typeof id !== 'string' || !isTime(createdAt) || !isTime(lastSeenAt)) return [];
  return [
    {
      id,
      browser: textOrNull(browser),
      system: textOrNull(system),
      kind: kinds.find((known) => known === kind) ?? 'unknown',
      current: current === true,
      createdAt,
      lastSeenAt,
    },
  ];
}

/** Trusts nothing: leaves out what does not look like a device. */
export function readPage(answer: unknown): DevicePage {
  if (!isRecord(answer) || !Array.isArray(answer['devices'])) {
    throw new Error('The answer has no devices');
  }
  return { devices: answer['devices'].flatMap(readOne), next: textOrNull(answer['next']) };
}

export async function fetchDevices(cursor?: string): Promise<DevicePage> {
  const query = cursor ? `?${new URLSearchParams({ cursor }).toString()}` : '';
  return readPage(await (await accountRequest(`/sessions${query}`)).json());
}

export async function logOutDevice(id: string): Promise<void> {
  try {
    await accountRequest(`/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
  } catch (error) {
    // It logged out by itself meanwhile, which is what was wanted.
    if (!(error instanceof ResponseError && error.status === 404)) throw error;
  }
}

export async function logOutOthers(): Promise<void> {
  await accountRequest('/sessions/others', { method: 'DELETE' });
}
