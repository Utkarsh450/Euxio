import type { CookieSerializeOptions } from '@fastify/cookie';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { SESSION_DAYS } from '../sessions/sessions.repository.ts';
import { pendingSchema, type PendingLogin } from './auth.schema.ts';

const PENDING_MINUTES = 10;

/** Scripts can not read these cookies, and other websites can not send them with a change. */
export function makeCookies(isProduction: boolean) {
  const options: CookieSerializeOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };
  // Browsers accept the __Host- prefix only over https, for this exact host.
  const prefix = isProduction ? '__Host-' : '';
  const session = `${prefix}library_session`;
  const pending = `${prefix}library_login`;

  return {
    readSession: (request: FastifyRequest) => request.cookies[session],
    setSession: (reply: FastifyReply, token: string) =>
      reply.setCookie(session, token, { ...options, maxAge: SESSION_DAYS * 24 * 60 * 60 }),
    clearSession: (reply: FastifyReply) => reply.clearCookie(session, options),

    setPending: (reply: FastifyReply, login: PendingLogin) =>
      reply.setCookie(pending, Buffer.from(JSON.stringify(login)).toString('base64url'), {
        ...options,
        signed: true,
        maxAge: PENDING_MINUTES * 60,
      }),
    /** Works once: the cookie is removed while it is read. */
    takePending(request: FastifyRequest, reply: FastifyReply): PendingLogin | null {
      const raw = request.cookies[pending];
      if (!raw) return null;
      reply.clearCookie(pending, options);
      const { valid, value } = request.unsignCookie(raw);
      if (!valid) return null;
      return pendingSchema.parse(JSON.parse(Buffer.from(value, 'base64url').toString()));
    },
  };
}

export type Cookies = ReturnType<typeof makeCookies>;
