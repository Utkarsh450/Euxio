export type DeviceKind = 'computer' | 'phone' | 'tablet' | 'unknown';

export interface Device {
  id: string;
  browser: string | null;
  system: string | null;
  kind: DeviceKind;
  /** The one this page is open on. */
  current: boolean;
  createdAt: string;
  lastSeenAt: string;
}

export interface DevicePage {
  devices: readonly Device[];
  /** Asks for the next page. Null on the last one. */
  next: string | null;
}
