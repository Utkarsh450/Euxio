import { z } from 'zod';
import { cursorSchema } from '../../shared/cursor.ts';

export const PAGE_SIZE = 10;

export const pageQuery = z.object({ cursor: cursorSchema.optional() });
export const sessionParams = z.object({ id: z.uuid() });

const deviceSchema = z.object({
  id: z.uuid(),
  browser: z.string().nullable(),
  system: z.string().nullable(),
  kind: z.enum(['computer', 'phone', 'tablet', 'unknown']),
  /** The device that is asking. */
  current: z.boolean(),
  createdAt: z.iso.datetime(),
  lastSeenAt: z.iso.datetime(),
});

/** The newest login first. `next` is null on the last page. */
export const devicesResponse = z.object({
  devices: z.array(deviceSchema),
  next: z.string().nullable(),
});

export type DevicesPage = z.infer<typeof devicesResponse>;
