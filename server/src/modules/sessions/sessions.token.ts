import { createHash, randomBytes } from 'node:crypto';

/** Goes to the browser once. It can not be guessed. */
export const makeToken = () => randomBytes(32).toString('base64url');

/** This is what the database keeps. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest();
