import { z } from 'zod';

/**
 * Where a page of a list ended: the time in microseconds, as exact as the database has it, and the id.
 * Unlike a page number it stays right when rows come or go in between, and it is as fast on page 100.
 */
const partsSchema = z.tuple([z.string().regex(/^\d{1,16}$/), z.uuid()]);

export interface Cursor {
  time: string;
  id: string;
}

export const writeCursor = ({ time, id }: Cursor) =>
  Buffer.from(`${time}.${id}`).toString('base64url');

/** For a query string. Refuses everything `writeCursor` did not make. */
export const cursorSchema = z
  .string()
  .max(100)
  .transform((text, context): Cursor => {
    const parts = partsSchema.safeParse(Buffer.from(text, 'base64url').toString().split('.'));
    if (parts.success) return { time: parts.data[0], id: parts.data[1] };
    context.addIssue({ code: 'custom', message: 'Not a place in this list' });
    return z.NEVER;
  });
