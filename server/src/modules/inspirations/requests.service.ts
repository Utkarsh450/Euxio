import type { Cache } from '../../cache/cache.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { makeSlug } from '../../shared/slug.ts';
import type { User } from '../users/users.schema.ts';
import { readRange } from './inspirations.range.ts';
import type { DesignChange, NewRequest, OwnRequest, Review } from './inspirations.schema.ts';
import { forgetLists, noDesign } from './inspirations.service.ts';
import {
  addRequest,
  changeDesign,
  countWaiting,
  decide,
  deleteDesign,
  findPicture,
  findVideo,
  listRequests,
  listWaiting,
  readVideo,
} from './requests.repository.ts';

/** Enough for one person, and few enough that we can look at every one. */
export const MOST_WAITING = 3;

type FindUser = () => Promise<User | null>;

/** Everyone sees what is approved. Before that, only who asked and who decides. */
async function maySee(file: { isPublic: boolean; userId: string | null }, findUser: FindUser) {
  if (file.isPublic) return true;
  const user = await findUser();
  return user !== null && (user.role === 'admin' || user.id === file.userId);
}

export function makeRequests(database: Database, cache: Cache) {
  return {
    async add(userId: string, request: NewRequest): Promise<void> {
      await database.$transaction(async (client) => {
        if ((await countWaiting(client, userId)) >= MOST_WAITING) {
          throw new AppError(
            409,
            'too_many_requests_waiting',
            'Wait until we looked at the others',
          );
        }
        await addRequest(client, userId, makeSlug(request.title), request);
      });
    },
    async own(userId: string): Promise<OwnRequest[]> {
      const rows = await listRequests(database, userId);
      return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
    },
    waiting: async () => listWaiting(database),
    async review(adminId: string, slug: string, review: Review): Promise<void> {
      const isDone = await database.$transaction(async (client) =>
        decide(client, adminId, slug, review),
      );
      if (!isDone) throw new AppError(404, 'no_such_request', 'This request is not waiting');
      await forgetLists(cache);
    },
    async change(slug: string, change: DesignChange): Promise<void> {
      const result = await changeDesign(database, slug, change);
      if (result === 'missing') throw noDesign();
      if (result === 'taken') {
        throw new AppError(409, 'already_here', 'Another design has this address');
      }
      await forgetLists(cache);
    },
    async remove(slug: string): Promise<void> {
      if (!(await deleteDesign(database, slug))) throw noDesign();
      await forgetLists(cache);
    },
    async picture(slug: string, findUser: FindUser) {
      const picture = await findPicture(database, slug);
      if (picture && (await maySee(picture, findUser))) return picture;
      throw new AppError(404, 'no_such_picture', 'There is no such picture');
    },
    /** The part of a video that a browser asks for, or all of it. */
    async video(slug: string, findUser: FindUser, rangeHeader?: string) {
      const video = await findVideo(database, slug);
      if (video && (await maySee(video, findUser))) {
        const range = readRange(rangeHeader, video.size);
        if (range === 'outside') {
          throw new AppError(416, 'no_such_part', 'The video is shorter than that');
        }
        const part = range ?? { from: 0, to: video.size - 1 };
        const bytes = await readVideo(database, video.id, part);
        if (bytes) return { ...video, ...part, bytes, isPart: range !== null };
      }
      throw new AppError(404, 'no_such_video', 'There is no such video');
    },
  };
}
