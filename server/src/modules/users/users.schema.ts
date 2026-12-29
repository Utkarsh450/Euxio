import { z } from 'zod';

/** What the website may know about the person who is logged in. */
export const publicUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  avatarUrl: z.string().nullable(),
  role: z.enum(['member', 'admin']),
});

export const userSchema = publicUserSchema.extend({ status: z.enum(['active', 'suspended']) });

export type User = z.infer<typeof userSchema>;
