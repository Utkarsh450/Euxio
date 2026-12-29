import { createHmac } from 'node:crypto';

export const dayOf = (now: Date) => now.toISOString().slice(0, 10);

/**
 * Stands for one person on one day. The next day it is another one, and nobody can tell who it was
 * without the secret of this server.
 */
export const viewerOf = (secret: string, day: string, person: string) =>
  createHmac('sha256', secret).update(`view:${day}:${person}`).digest().subarray(0, 16);
