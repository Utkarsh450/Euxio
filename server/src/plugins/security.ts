import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyPlugin from 'fastify-plugin';
import type { Env } from '../config/env.ts';
import type { HitCounter } from '../limits/hits.ts';
import { limitStore } from '../limits/limit.store.ts';
import { AppError } from '../shared/app-error.ts';

const reading = new Set(['GET', 'HEAD', 'OPTIONS']);

interface SecurityOptions {
  env: Env;
  counter: HitCounter;
}

export const security = fastifyPlugin<SecurityOptions>(async (app, { env, counter }) => {
  await app.register(helmet);
  await app.register(cors, {
    origin: env.webOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });
  await app.register(rateLimit, {
    max: 200,
    timeWindow: '1 minute',
    keyGenerator: (request) => request.visitor,
    store: limitStore(counter),
    errorResponseBuilder: () =>
      new AppError(429, 'too_many_requests', 'Too many requests. Wait a minute and try again.'),
  });
  await app.register(cookie, { secret: env.cookieSecret });

  // Browsers send the cookie along by themselves, so changes must come from our own website.
  // It runs after the limits, which count in `onRequest`, so refused requests count as well.
  app.addHook('preParsing', async (request) => {
    if (reading.has(request.method) || request.is404) return;
    if (!env.webOrigins.includes(request.headers.origin ?? '')) {
      throw new AppError(403, 'wrong_origin', 'This request must come from the website');
    }
  });
});
