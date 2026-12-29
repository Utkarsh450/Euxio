import fastifyPlugin from 'fastify-plugin';
import type { Logger } from '../shared/logger.ts';

/** One line per answer. The query is left out, because the login sends secrets in it. */
export const requestLog = fastifyPlugin<{ logger: Logger }>((app, { logger }, done) => {
  app.addHook('onResponse', async (request, reply) => {
    const level = reply.statusCode >= 500 ? 'error' : reply.statusCode >= 400 ? 'warn' : 'info';
    logger.log(level, 'Request', {
      requestId: request.id,
      method: request.method,
      path: request.url.split('?')[0],
      status: reply.statusCode,
      ms: Math.round(reply.elapsedTime),
    });
  });
  done();
});
