import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { openSession } from '../sessions/sessions.repository.ts';
import { signIn } from '../users/users.service.ts';
import type { PendingLogin } from './auth.schema.ts';
import type { GoogleClient } from './google.client.ts';

const secret = () => randomBytes(24).toString('base64url');

export function sameText(left: string, right: string): boolean {
  const [a, b] = [Buffer.from(left), Buffer.from(right)];
  return a.length === b.length && timingSafeEqual(a, b);
}

export function makeAuthService({
  database,
  google,
}: {
  database: Database;
  google: GoogleClient;
}) {
  return {
    async start(returnTo: string): Promise<{ url: string; pending: PendingLogin }> {
      const [state, nonce] = [secret(), secret()];
      const { url, verifier } = await google.start({ state, nonce });
      return { url, pending: { state, nonce, verifier, returnTo } };
    },

    /** Returns the token of the new session. */
    async finish(
      pending: PendingLogin,
      { code, state }: { code: string; state: string },
      userAgent: string | undefined,
    ): Promise<string> {
      if (!sameText(pending.state, state)) {
        throw new AppError(400, 'wrong_state', 'This login was not started here');
      }
      // Ask Google first, so no connection to the database waits for the network.
      const profile = await google.finish({ code, ...pending });
      return database.$transaction(async (client) => {
        const user = await signIn(client, profile);
        return openSession(client, user.id, userAgent);
      });
    },
  };
}
