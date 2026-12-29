import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import type { Env } from '../../config/env.ts';
import type { Profile } from '../users/users.repository.ts';

export interface LoginStart {
  url: string;
  verifier: string;
}

/** The only part that talks to Google. Tests use a pretend one. */
export interface GoogleClient {
  start: (login: { state: string; nonce: string }) => Promise<LoginStart>;
  finish: (login: { code: string; verifier: string; nonce: string }) => Promise<Profile>;
}

const claims = z.object({
  sub: z.string().min(1),
  nonce: z.string(),
  email: z.email(),
  // An address nobody has checked must not open an account.
  email_verified: z.literal(true),
  name: z.string().trim().max(200).optional(),
  picture: z
    .url({ protocol: /^https$/ })
    .max(2048)
    .optional()
    .catch(undefined),
});

/** Takes the person out of Google's answer. It must be the answer to our own question. */
export function profileFrom(payload: unknown, nonce: string): Profile {
  const { sub, email, name, picture, ...rest } = claims.parse(payload);
  if (rest.nonce !== nonce) throw new Error('The answer belongs to another login');
  return {
    provider: 'google',
    providerUserId: sub,
    email,
    name: name || (email.split('@')[0] ?? email),
    avatarUrl: picture ?? null,
  };
}

export function makeGoogleClient({
  clientId,
  clientSecret,
  redirectUri,
}: Env['google']): GoogleClient {
  const client = () =>
    new OAuth2Client({
      clientId,
      clientSecret,
      redirectUri,
      // Sooner than our own answer has to be there, so people get back to the website.
      transporterOptions: { timeout: 8000 },
    });
  return {
    async start({ state, nonce }) {
      const google = client();
      const { codeVerifier, codeChallenge } = await google.generateCodeVerifierAsync();
      if (!codeChallenge) throw new Error('No code challenge');
      const url = google.generateAuthUrl({
        scope: ['openid', 'email', 'profile'],
        state,
        nonce,
        prompt: 'select_account',
        code_challenge: codeChallenge,
        code_challenge_method: CodeChallengeMethod.S256,
      });
      return { url, verifier: codeVerifier };
    },
    async finish({ code, verifier, nonce }) {
      const google = client();
      const { tokens } = await google.getToken({ code, codeVerifier: verifier });
      if (!tokens.id_token) throw new Error('Google sent no identity');
      // Checks the signature, who made it, for whom, and until when it is valid.
      const ticket = await google.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
      return profileFrom(ticket.getPayload(), nonce);
    },
  };
}
