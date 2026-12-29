import { randomBytes } from 'node:crypto';
import { z } from 'zod';

export const slugSchema = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Not a name we use in addresses');

/** A readable name for an address. The end makes it unlike any other. */
export function makeSlug(title: string): string {
  const words = title
    .normalize('NFKD')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .slice(0, 50)
    .replaceAll(/^-+|-+$/g, '');
  return `${words || 'design'}-${randomBytes(4).toString('hex')}`;
}
