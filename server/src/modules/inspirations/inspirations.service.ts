import type { Cache } from '../../cache/cache.ts';
import type { Database } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { writeCursor, type Cursor } from '../../shared/cursor.ts';
import {
  addViews,
  changeLike,
  findDesign,
  listCommunity,
  listLiked,
  listTeam,
  removeOldViews,
} from './inspirations.repository.ts';
import {
  designsResponse,
  PAGE_SIZE,
  teamResponse,
  type DesignsPage,
} from './inspirations.schema.ts';
import { dayOf, viewerOf } from './inspirations.viewer.ts';

const FIRST = 'inspirations:first';
const TEAM = 'inspirations:team';
/** Every visitor sees these two, so they are kept for a minute. */
export const forgetLists = async (cache: Cache) =>
  Promise.all([cache.forget(FIRST), cache.forget(TEAM)]);

export const noDesign = () => new AppError(404, 'no_such_design', 'This design is not here');

export function makeInspirations(database: Database, cache: Cache, secret: string) {
  async function page(after?: Cursor): Promise<DesignsPage> {
    // One more than fits, to know whether there is another page.
    const rows = await listCommunity(database, { after, limit: PAGE_SIZE + 1 });
    const shown = rows.slice(0, PAGE_SIZE);
    const last = shown.at(-1);
    return {
      designs: shown.map(({ id: _id, time: _time, ...design }) => design),
      next: last && rows.length > PAGE_SIZE ? writeCursor(last) : null,
    };
  }

  return {
    list: async (after?: Cursor): Promise<DesignsPage> =>
      after
        ? page(after)
        : ((await cache.remember(FIRST, designsResponse, async () => page())) ?? page()),
    team: async () =>
      (await cache.remember(TEAM, teamResponse, async () => ({
        counts: await listTeam(database),
      }))) ?? { counts: [] },
    async one(slug: string) {
      const design = await findDesign(database, slug);
      if (!design) throw noDesign();
      return design;
    },
    liked: async (userId: string) => listLiked(database, userId),
    async like(userId: string, slug: string, liked: boolean): Promise<number> {
      const likes = await changeLike(database, userId, slug, liked);
      if (likes === null) throw noDesign();
      await forgetLists(cache);
      return likes;
    },
    /** `person` is an account, or an address on the network. It is not kept. */
    async see(slugs: string[], person: string, now = new Date()) {
      const day = dayOf(now);
      const counted = await addViews(database, slugs, viewerOf(secret, day, person), day);
      if (counted > 0) await removeOldViews(database, day);
    },
  };
}
