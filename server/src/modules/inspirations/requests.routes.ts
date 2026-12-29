import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Env } from '../../config/env.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { makeGuard } from '../auth/auth.guard.ts';
import { makeSessions } from '../sessions/sessions.service.ts';
import {
  changeBody,
  REQUEST_BYTES,
  requestBody,
  requestsResponse,
  reviewBody,
  slugParams,
  waitingResponse,
} from './inspirations.schema.ts';
import { makeRequests } from './requests.service.ts';

interface RequestsOptions {
  env: Env;
  database: Database;
  cache: Cache;
}

/** In milliseconds. A video takes a while on a slow connection. */
const UPLOAD_IN = 125_000;

const perMinute = (max: number) => ({ rateLimit: { max, timeWindow: '1 minute' } });

const fileHeaders = (isPublic: boolean) => ({
  // A day at most, so one that we take down is soon gone everywhere.
  'cache-control': isPublic ? 'public, max-age=86400' : 'private, no-store',
  // The website has another address on the same site.
  'cross-origin-resource-policy': 'same-site',
});

/* oxlint-disable oxc/no-async-endpoint-handlers -- Fastify waits for them, Express would not */

/** People ask us to show their design, and an admin decides. */
export const requestsRoutes: FastifyPluginAsyncZod<RequestsOptions> = async (
  app,
  { env, database, cache },
) => {
  const { requireUser, requireAdmin, findUser } = makeGuard(env, makeSessions(database, cache));
  const requests = makeRequests(database, cache);

  app.addHook('onSend', async (_request, reply) => {
    if (!reply.hasHeader('cache-control')) reply.header('cache-control', 'no-store');
  });

  app.post(
    '/inspirations/requests',
    {
      schema: { body: requestBody, response: { 204: z.null() } },
      bodyLimit: REQUEST_BYTES,
      handlerTimeout: UPLOAD_IN,
      config: perMinute(10),
      // Before the body is read, so nobody can make us read large ones without a login.
      onRequest: async (request) => {
        if (!env.takesDesigns) {
          throw new AppError(403, 'requests_closed', 'We take no designs at the moment');
        }
        await requireUser(request);
      },
    },
    async (request, reply) => {
      await requests.add((await requireUser(request)).id, request.body);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/inspirations/requests',
    { schema: { response: { 200: requestsResponse } } },
    async (request) => ({ requests: await requests.own((await requireUser(request)).id) }),
  );

  app.get(
    '/inspirations/waiting',
    { schema: { response: { 200: waitingResponse } } },
    async (request) => {
      await requireAdmin(request);
      return { requests: await requests.waiting() };
    },
  );

  app.patch(
    '/inspirations/:slug',
    { schema: { params: slugParams, body: reviewBody, response: { 204: z.null() } } },
    async (request, reply) => {
      const { id } = await requireAdmin(request);
      await requests.review(id, request.params.slug, request.body);
      return reply.code(204).send(null);
    },
  );

  app.put(
    '/inspirations/:slug',
    { schema: { params: slugParams, body: changeBody, response: { 204: z.null() } } },
    async (request, reply) => {
      await requireAdmin(request);
      await requests.change(request.params.slug, request.body);
      return reply.code(204).send(null);
    },
  );

  app.delete(
    '/inspirations/:slug',
    { schema: { params: slugParams, response: { 204: z.null() } } },
    async (request, reply) => {
      await requireAdmin(request);
      await requests.remove(request.params.slug);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/inspirations/:slug/picture',
    // A page shows many at once.
    { schema: { params: slugParams }, config: perMinute(600) },
    async (request, reply) => {
      const find = async () => findUser(request);
      const { type, bytes, isPublic } = await requests.picture(request.params.slug, find);
      return reply.type(type).headers(fileHeaders(isPublic)).send(bytes);
    },
  );

  app.get(
    '/inspirations/:slug/video',
    { schema: { params: slugParams }, config: perMinute(600) },
    async (request, reply) => {
      const find = async () => findUser(request);
      const { slug } = request.params;
      const video = await requests.video(slug, find, request.headers.range);
      const { type, bytes, size, from, to, isPart, isPublic } = video;
      if (isPart) reply.code(206).header('content-range', `bytes ${from}-${to}/${size}`);
      return reply
        .type(type)
        .headers({ ...fileHeaders(isPublic), 'accept-ranges': 'bytes' })
        .send(bytes);
    },
  );
};
