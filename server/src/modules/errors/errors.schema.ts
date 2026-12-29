import { z } from 'zod';
import { cursorSchema } from '../../shared/cursor.ts';

export const PAGE_SIZE = 20;
export const REPORT_BYTES = 16_000;

/** What the website tells us. Who it was is left out on purpose. */
export const reportBody = z.strictObject({
  message: z.string().min(1).max(2000),
  stack: z.string().max(8000).nullable(),
  /** The page, without anything after a question mark. */
  path: z
    .string()
    .max(200)
    .regex(/^\/[^?#\s]*$/),
});

export const errorsQuery = z.object({ cursor: cursorSchema.optional() });
export const errorParams = z.object({ id: z.uuid() });

export const errorSchema = z.object({
  id: z.uuid(),
  source: z.enum(['website', 'server']),
  message: z.string(),
  stack: z.string().nullable(),
  path: z.string(),
  device: z.string().nullable(),
  times: z.number().int().positive(),
  firstSeenAt: z.iso.datetime(),
  lastSeenAt: z.iso.datetime(),
});
/** The latest first. `next` is null on the last page. */
export const errorsResponse = z.object({
  errors: z.array(errorSchema),
  next: z.string().nullable(),
});

export type ErrorReport = z.infer<typeof errorSchema>;
export type ErrorsPage = z.infer<typeof errorsResponse>;
