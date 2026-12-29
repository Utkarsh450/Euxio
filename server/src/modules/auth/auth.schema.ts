import { z } from 'zod';
import { publicUserSchema } from '../users/users.schema.ts';

export const startQuery = z.object({ returnTo: z.string().max(500).optional() });

/** Google sends a code, or an error when people cancel. */
export const callbackQuery = z.object({
  code: z.string().min(1).max(2048).optional(),
  state: z.string().min(1).max(200).optional(),
  error: z.string().max(200).optional(),
});

/** Null when nobody is logged in. That is an answer, not a problem. */
export const meResponse = z.object({ user: publicUserSchema.nullable() });

/** What we need to remember between leaving for Google and coming back. */
export const pendingSchema = z.object({
  state: z.string(),
  nonce: z.string(),
  verifier: z.string(),
  returnTo: z.string(),
});

export type PendingLogin = z.infer<typeof pendingSchema>;
