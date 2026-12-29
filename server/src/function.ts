/* Runs the server as a Neon Function. The settings are in neon.ts. */
import { readEnv } from './config/env.ts';
import { toFetchHandler } from './http/fetch-handler.ts';
import { makeServer } from './server.ts';

// Once for each copy, so all of its requests share the connections.
const { app } = await makeServer(readEnv(process.env));

export default toFetchHandler(app);
