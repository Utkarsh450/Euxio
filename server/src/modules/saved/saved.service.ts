import { z } from 'zod';
import type { Cache } from '../../cache/cache.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { addSaved, listSaved, removeSaved } from './saved.repository.ts';
import type { Change } from './saved.schema.ts';

const MOST = 1000;
const keyFor = (userId: string) => `saved:${userId}`;
const listSchema = z.array(z.string());

export function makeSaved(database: Database, cache: Cache) {
  /** All names go to the database at once, so 500 changes need no more queries than one. */
  async function store(userId: string, changes: Change[]) {
    const names = (saved: boolean) =>
      changes.filter((change) => change.saved === saved).map(({ slug }) => slug);
    return database.$transaction(async (client) => {
      await removeSaved(client, userId, names(false));
      await addSaved(client, userId, names(true));
      const slugs = await listSaved(client, userId);
      if (slugs.length > MOST) throw new AppError(400, 'too_many_saved', 'Your list is full');
      return slugs;
    });
  }

  return {
    /** Applies the changes of one browser and returns the whole list. Sending them twice does no harm. */
    async apply(userId: string, changes: Change[]): Promise<string[]> {
      if (changes.length === 0) {
        const load = async () => listSaved(database, userId);
        return (await cache.remember(keyFor(userId), listSchema, load)) ?? [];
      }
      const slugs = await store(userId, changes);
      await cache.forget(keyFor(userId));
      return slugs;
    },
  };
}
