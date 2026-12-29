import { z } from 'zod';
import { cursorSchema } from '../../shared/cursor.ts';
import { slugSchema } from '../../shared/slug.ts';
import { lineOf, pictureSchema, publicUrl, videoSchema } from './inspirations.input.ts';

export const PAGE_SIZE = 12;
/** Base64 is a third longer than the picture and the video. The rest is room for the text. */
export const REQUEST_BYTES = 10_950_000;

export const slugParams = z.object({ slug: slugSchema });
export const pageQuery = z.object({ cursor: cursorSchema.optional() });

const count = z.number().int().nonnegative();
export const countsSchema = z.object({ slug: z.string(), likes: count, views: count });
export const designSchema = countsSchema.extend({
  title: z.string(),
  /** Only older requests have these two. */
  url: z.string().nullable(),
  idea: z.string().nullable(),
  /** Who made it, and where to find them. */
  by: z.string(),
  byUrl: z.string().nullable(),
  hasVideo: z.boolean(),
});

/** The newest first. `next` is null on the last page. */
export const designsResponse = z.object({
  designs: z.array(designSchema),
  next: z.string().nullable(),
});
export const teamResponse = z.object({ counts: z.array(countsSchema) });
export const likedResponse = z.object({ slugs: z.array(z.string()) });
export const likeResponse = z.object({ likes: count });

export const viewsBody = z.object({
  slugs: z
    .array(slugSchema)
    .min(1)
    .max(50)
    .refine((all) => new Set(all).size === all.length, 'A design is in the list twice'),
});

export const requestBody = z.object({
  title: lineOf(2, 60),
  /** Who gets the credit: a person or a studio. */
  maker: lineOf(1, 60),
  /** A profile or a website of theirs. */
  makerUrl: publicUrl.nullable(),
  picture: pictureSchema,
  /** With a video, the picture is what people see before it plays. */
  video: videoSchema.nullable().default(null),
  /** The person says that it is theirs, or that they may show it. */
  mayShow: z.literal(true),
});

/** What an admin can change on a design that everyone sees. */
export const changeBody = z.object({
  title: lineOf(2, 60),
  maker: lineOf(1, 60),
  makerUrl: publicUrl.nullable(),
  url: publicUrl.nullable(),
  idea: lineOf(10, 160).nullable(),
});

export const statusSchema = z.enum(['pending', 'approved', 'declined']);
export const requestSchema = z.object({
  slug: z.string(),
  title: z.string(),
  status: statusSchema,
  reason: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export const requestsResponse = z.object({ requests: z.array(requestSchema) });

export const waitingResponse = z.object({
  requests: z.array(designSchema.omit({ likes: true, views: true })),
});
export const reviewBody = z.discriminatedUnion('decision', [
  z.object({ decision: z.literal('approve') }),
  z.object({ decision: z.literal('decline'), reason: lineOf(1, 300) }),
]);

export type Counts = z.infer<typeof countsSchema>;
export type Design = z.infer<typeof designSchema>;
export type DesignsPage = z.infer<typeof designsResponse>;
export type DesignChange = z.infer<typeof changeBody>;
export type NewRequest = z.infer<typeof requestBody>;
export type OwnRequest = z.infer<typeof requestSchema>;
export type Review = z.infer<typeof reviewBody>;
