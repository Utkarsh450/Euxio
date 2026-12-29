import type { FastifyRequest } from 'fastify';
import type { Env } from '../../config/env.ts';
import { AppError } from '../../shared/app-error.ts';
import type { Asking, Sessions } from '../sessions/sessions.service.ts';
import type { User } from '../users/users.schema.ts';
import { makeCookies } from './auth.cookies.ts';

/** For routes that need a person: they return who is asking, or refuse. */
export function makeGuard(env: Env, sessions: Sessions) {
  const { readSession } = makeCookies(env.isProduction);

  async function look(request: FastifyRequest) {
    const token = readSession(request);
    return { token, user: token ? await sessions.find(token) : null };
  }
  async function find(request: FastifyRequest) {
    const { token, user } = await look(request);
    if (!token || !user) throw new AppError(401, 'login_needed', 'Log in first');
    return { token, user };
  }

  return {
    /** For routes that everyone may use: null when nobody is logged in. */
    findUser: async (request: FastifyRequest): Promise<User | null> => (await look(request)).user,
    requireAdmin: async (request: FastifyRequest): Promise<User> => {
      const { user } = await find(request);
      if (user.role !== 'admin') throw new AppError(403, 'admins_only', 'Only admins may do this');
      return user;
    },
    requireUser: async (request: FastifyRequest): Promise<User> => (await find(request)).user,
    /** Also says which device is asking. */
    requireSession: async (request: FastifyRequest): Promise<Asking> => {
      const { token, user } = await find(request);
      return { token, userId: user.id };
    },
  };
}
