import type { FastifyError, FastifyRequest } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import type { ErrorReports } from '../modules/errors/errors.service.ts';
import { AppError } from '../shared/app-error.ts';
import { errorDetails, type Logger } from '../shared/logger.ts';

const answer = (code: string, message: string) => ({ error: { code, message } });

interface ErrorHandlerOptions {
  logger: Logger;
  reports: ErrorReports;
}

/** Every problem leaves in one shape, and unexpected ones never show their details. */
export const errorHandler = fastifyPlugin<ErrorHandlerOptions>((app, { logger, reports }, done) => {
  /** Nobody waits for this one. It never throws. */
  const note = (request: FastifyRequest, error: Error) =>
    void reports.note({
      source: 'server',
      message: error.message,
      stack: error.stack,
      path: `${request.method} ${request.routeOptions.url ?? '/'}`,
    });

  // Guessing addresses counts too.
  app.setNotFoundHandler({ preHandler: app.rateLimit() }, async (_request, reply) =>
    reply.code(404).send(answer('not_found', 'There is nothing at this address')),
  );

  app.setErrorHandler<FastifyError | AppError>(async (error, request, reply) => {
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send(answer(error.code, error.message));
    }
    if ('validation' in error && error.validation) {
      return reply.code(400).send(answer('invalid_request', error.message));
    }
    if ('code' in error && error.code === 'FST_ERR_HANDLER_TIMEOUT') {
      logger.error('Request took too long', { requestId: request.id });
      note(request, error);
      return reply.code(503).send(answer('too_slow', 'This took too long. Try again.'));
    }
    const status = error.statusCode ?? 500;
    if (status < 500) return reply.code(status).send(answer('request_refused', error.message));
    logger.error('Request failed', { requestId: request.id, ...errorDetails(error) });
    note(request, error);
    return reply.code(500).send(answer('internal_error', 'Something went wrong on our side'));
  });
  done();
});
