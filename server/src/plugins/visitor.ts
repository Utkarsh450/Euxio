import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { FastifyRequest } from 'fastify';
import fastifyPlugin from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyRequest {
    /** The address of the visitor. Limits count by it. */
    readonly visitor: string;
  }
}

/** Added by the host of the website, see vercel.json. */
const SECRET_HEADER = 'x-proxy-secret';
/** Vercel writes it itself, over anything a visitor sends. */
const ADDRESS_HEADER = 'x-vercel-forwarded-for';

const digest = (text: string) => createHash('sha256').update(text).digest();

/** Compares in the same time for every guess. */
function makeCheck(secret: string) {
  const expected = digest(secret);
  return (guess: unknown) => typeof guess === 'string' && timingSafeEqual(digest(guess), expected);
}

/**
 * The website passes visitors on, so the server only sees the address of its host. The host names
 * the real one. This server can also be reached directly, so only the secret proves who wrote it.
 */
export const visitor = fastifyPlugin<{ proxySecret: string | null }>(
  (app, { proxySecret }, done) => {
    const isOurHost = proxySecret ? makeCheck(proxySecret) : () => false;
    app.decorateRequest('visitor', {
      getter(this: FastifyRequest) {
        const named = this.headers[ADDRESS_HEADER];
        const isNamed = typeof named === 'string' && isIP(named) > 0;
        return isNamed && isOurHost(this.headers[SECRET_HEADER]) ? named : this.ip;
      },
    });
    done();
  },
);
