import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { errorDetails, type Logger } from '../../shared/logger.ts';
import { makeSessions } from '../sessions/sessions.service.ts';
import { makeCookies } from './auth.cookies.ts';
import { returnUrl, safePath, type LoginResult } from './auth.return-to.ts';
import { callbackQuery, meResponse, startQuery } from './auth.schema.ts';
import { makeAuthService } from './auth.service.ts';
import type { GoogleClient } from './google.client.ts';

interface AuthOptions {
  env: Env;
  database: Database;
  cache: Cache;
  google: GoogleClient;
  logger: Logger;
}

const strict = { rateLimit: { max: 20, timeWindow: '1 minute' } };
/** The website opens these in a small window, which this header would cut off from it. */
const helmet = { crossOriginOpenerPolicy: false };

export const authRoutes: FastifyPluginAsyncZod<AuthOptions> = async (
  app,
  { env, database, cache, google, logger },
) => {
  const cookies = makeCookies(env.isProduction);
  const sessions = makeSessions(database, cache);
  const service = makeAuthService({ database, google });

  // Answers here belong to one person, so nothing may keep a copy.
  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
  });

  app.get(
    '/auth/google',
    { schema: { querystring: startQuery }, config: strict, helmet },
    async (request, reply) => {
      const { url, pending } = await service.start(safePath(request.query.returnTo, env.webOrigin));
      cookies.setPending(reply, pending);
      return reply.redirect(url);
    },
  );

  /** People see this address in their browser, so problems lead back to the website too. */
  app.get(
    '/auth/google/callback',
    { schema: { querystring: callbackQuery }, config: strict, helmet },
    async (request, reply) => {
      const pending = cookies.takePending(request, reply);
      const back = async (result: LoginResult) =>
        reply.redirect(returnUrl(pending?.returnTo ?? '/', env.webOrigin, result));
      const { code, state, error } = request.query;
      if (error === 'access_denied') return back('cancelled');
      if (!pending || !code || !state) return back('failed');
      try {
        const token = await service.finish(pending, { code, state }, request.headers['user-agent']);
        // This browser gets a new login, so its old one would only be a second row for one device.
        const old = cookies.readSession(request);
        if (old) await sessions.close(old);
        cookies.setSession(reply, token);
        return await back('done');
      } catch (problem) {
        logger.warn('Login failed', { requestId: request.id, ...errorDetails(problem) });
        const suspended = problem instanceof AppError && problem.code === 'account_suspended';
        return back(suspended ? 'suspended' : 'failed');
      }
    },
  );

  app.get('/auth/me', { schema: { response: { 200: meResponse } } }, async (request, reply) => {
    const token = cookies.readSession(request);
    const user = token ? await sessions.find(token) : null;
    if (token && !user) cookies.clearSession(reply);
    return { user };
  });

  app.post('/auth/logout', { schema: { response: { 204: z.null() } } }, async (request, reply) => {
    const token = cookies.readSession(request);
    if (token) await sessions.close(token);
    cookies.clearSession(reply);
    return reply.code(204).send(null);
  });
};
