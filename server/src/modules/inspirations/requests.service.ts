import type { Cache } from '../../cache/cache.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { makeSlug } from '../../shared/slug.ts';
import type { User } from '../users/users.schema.ts';
import type { NewRequest, OwnRequest, Review } from './inspirations.schema.ts';
import { forgetLists } from './inspirations.service.ts';
import {
  addRequest,
  countWaiting,
  decide,
  findPicture,
  listRequests,
  listWaiting,
} from './requests.repository.ts';

/** Enough for one person, and few enough that we can look at every one. */
export const MOST_WAITING = 3;

export function makeRequests(database: Database, cache: Cache) {
  return {
    async add(userId: string, request: NewRequest): Promise<void> {
      await database.transaction(async (client) => {
        if ((await countWaiting(client, userId)) >= MOST_WAITING) {
          throw new AppError(
            409,
            'too_many_requests_waiting',
            'Wait until we looked at the others',
          );
        }
        if (!(await addRequest(client, userId, makeSlug(request.title), request))) {
          throw new AppError(409, 'already_here', 'This design is already here, or waiting');
        }
      });
    },
    async own(userId: string): Promise<OwnRequest[]> {
      const rows = await listRequests(database, userId);
      return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
    },
    waiting: async () => listWaiting(database),
    async review(adminId: string, slug: string, review: Review): Promise<void> {
      const isDone = await database.transaction(async (client) =>
        decide(client, adminId, slug, review),
      );
      if (!isDone) throw new AppError(404, 'no_such_request', 'This request is not waiting');
      await forgetLists(cache);
    },
    /** Everyone sees approved ones. Before that, only who asked and who decides. */
    async picture(slug: string, findUser: () => Promise<User | null>) {
      const picture = await findPicture(database, slug);
      if (picture?.isPublic) return picture;
      const user = picture ? await findUser() : null;
      if (picture && user && (user.role === 'admin' || user.id === picture.userId)) return picture;
      throw new AppError(404, 'no_such_picture', 'There is no such picture');
    },
  };
}
