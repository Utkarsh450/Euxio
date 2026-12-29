/* Runs the server on a machine of its own, or on yours. */
import { readEnv } from './config/env.ts';
import { makeServer } from './server.ts';
import { errorDetails } from './shared/logger.ts';

const env = readEnv(process.env);
const server = await makeServer(env);
const { app, logger } = server;

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    logger.info(`Stopping after ${signal}`);
    server.close().catch((error: unknown) => {
      logger.error('Could not stop cleanly', errorDetails(error));
      process.exitCode = 1;
    });
  });
}

try {
  await app.listen({ host: env.host, port: env.port });
  logger.info(`Server listens on http://${env.host}:${env.port}`);
} catch (error) {
  logger.error('Could not start', errorDetails(error));
  await server.close();
  process.exitCode = 1;
}
