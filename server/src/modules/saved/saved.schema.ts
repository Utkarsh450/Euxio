import { z } from 'zod';
import { slugSchema } from '../../shared/slug.ts';

/** The oldest change first. A component can be in it only once. */
export const changesBody = z.object({
  changes: z
    .array(z.object({ slug: slugSchema, saved: z.boolean() }))
    .max(500)
    .refine((all) => new Set(all.map((change) => change.slug)).size === all.length, {
      message: 'A component is in the list twice',
    }),
});

/** The newest first. */
export const savedResponse = z.object({ slugs: z.array(z.string()) });

export type Change = z.infer<typeof changesBody>['changes'][number];
