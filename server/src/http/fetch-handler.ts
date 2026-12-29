import type { FastifyInstance } from 'fastify';

/** Answers without a body. A Response refuses one for them. */
const EMPTY = new Set([204, 205, 304]);

/**
 * Lets hosts that speak in web requests use the same server. No port is opened: every request goes
 * through the same limits, checks and routes as on a machine of its own.
 */
export function toFetchHandler(app: Pick<FastifyInstance, 'inject'>) {
  return async (request: Request): Promise<Response> => {
    const { pathname, search } = new URL(request.url);
    const body = request.body ? Buffer.from(await request.arrayBuffer()) : undefined;
    const answer = await app.inject({
      // A wrong one gets a 404 from the server.
      method: request.method,
      url: `${pathname}${search}`,
      headers: Object.fromEntries(request.headers),
      ...(body && { payload: body }),
    });
    const headers = new Headers();
    for (const [name, value] of Object.entries(answer.headers)) {
      // One line for each cookie. Joined, a browser could not read them.
      for (const one of [value].flat()) if (one !== undefined) headers.append(name, String(one));
    }
    const content = EMPTY.has(answer.statusCode) ? null : new Uint8Array(answer.rawPayload);
    return new Response(content, { status: answer.statusCode, headers });
  };
}
