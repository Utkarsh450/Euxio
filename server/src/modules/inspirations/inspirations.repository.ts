import type { Db } from '../../database/database.ts';
import { Prisma } from '../../database/generated/client.ts';
import type { Cursor } from '../../shared/cursor.ts';
import { after as isAfter, microseconds } from '../../shared/page.sql.ts';
import type { Counts, Design } from './inspirations.schema.ts';

const MOST_LIKED = 1000;
/** Yesterday still matters while midnight passes. */
const KEEP_DAYS = 2;
const CLEAN_AT_ONCE = 1000;

type DesignRow = Design & { id: string; time: string };

/** What everyone may see. */
export const shown = { source: 'community', status: 'approved' } as const;

/** The text of a design. It never reads a picture or a video, only whether there is one. */
export const designSelect = {
  slug: true,
  title: true,
  url: true,
  idea: true,
  maker: true,
  makerUrl: true,
  video: { select: { inspirationId: true } },
} satisfies Prisma.InspirationSelect;

type Selected = Prisma.InspirationGetPayload<{ select: typeof designSelect }>;

export const toDesign = ({ maker, makerUrl, video, ...design }: Selected) => ({
  ...design,
  // The table insists on a maker for everything that people send.
  by: maker ?? '',
  byUrl: makerUrl,
  hasVideo: video !== null,
});

export async function listTeam(db: Db): Promise<Counts[]> {
  const picks = await db.inspiration.findMany({
    where: { source: 'team', status: 'approved' },
    orderBy: { slug: 'asc' },
    select: { slug: true, likes: true, views: true },
  });
  return picks.map((pick) => ({ ...pick, views: Number(pick.views) }));
}

/** One page, from the place where the last one ended. */
export async function listCommunity(
  db: Db,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<DesignRow[]> {
  const approvedAt = Prisma.sql`approved_at`;
  return db.$queryRaw<DesignRow[]>`
    select id, slug, title, url, idea, maker as by, maker_url as "byUrl", likes,
      exists (select 1 from inspiration_videos where inspiration_id = inspirations.id) as "hasVideo",
      views::float8 as views, ${microseconds(approvedAt)} as time
    from inspirations
    where status = 'approved' and source = 'community' and ${isAfter(approvedAt, after)}
    order by approved_at desc, id desc
    limit ${limit}`;
}

/** One that everyone may see, or null. */
export async function findDesign(db: Db, slug: string): Promise<Design | null> {
  const found = await db.inspiration.findFirst({
    where: { slug, ...shown },
    select: { ...designSelect, likes: true, views: true },
  });
  return found && { ...toDesign(found), likes: found.likes, views: Number(found.views) };
}

export async function listLiked(db: Db, userId: string): Promise<string[]> {
  const likes = await db.inspirationLike.findMany({
    where: { userId, inspiration: { status: 'approved' } },
    orderBy: { createdAt: 'desc' },
    take: MOST_LIKED,
    select: { inspiration: { select: { slug: true } } },
  });
  return likes.map(({ inspiration }) => inspiration.slug);
}

const changes = {
  add: (userId: string) => Prisma.sql`
    insert into inspiration_likes (user_id, inspiration_id) select ${userId}::uuid, id from design
    on conflict do nothing returning inspiration_id`,
  remove: (userId: string) => Prisma.sql`
    delete from inspiration_likes using design
    where user_id = ${userId}::uuid and inspiration_id = design.id returning inspiration_id`,
} as const;

/**
 * Changes the like and its count in one step, so the two can't drift apart. Doing it twice changes
 * nothing. Returns the new count, or null when there is no such design.
 */
export async function changeLike(db: Db, userId: string, slug: string, liked: boolean) {
  const [design] = await db.$queryRaw<{ likes: number }[]>`
    with design as (select id, likes from inspirations where slug = ${slug} and status = 'approved'),
      changed as (${liked ? changes.add(userId) : changes.remove(userId)}),
      counted as (
        update inspirations set likes = likes + ${liked ? 1 : -1}::int
        where id in (select inspiration_id from changed) returning likes
      )
    select coalesce((select likes from counted), likes) as likes from design`;
  return design?.likes ?? null;
}

/**
 * Counts a person once a day for each design, all in one query. The rows are taken in the same
 * order every time, so two visitors at once wait for each other instead of blocking each other.
 */
export async function addViews(db: Db, slugs: string[], viewer: Uint8Array, day: string) {
  return db.$executeRaw`
    with seen as (
      insert into inspiration_views (day, inspiration_id, viewer)
      select ${day}::date, id, ${viewer} from inspirations
      where slug = any(${slugs}::text[]) and status = 'approved' order by id
      on conflict do nothing returning inspiration_id
    ), locked as (
      select id from inspirations where id in (select inspiration_id from seen)
      order by id for no key update
    )
    update inspirations set views = views + 1 from locked where inspirations.id = locked.id`;
}

/** Forgets who was here on earlier days. The counts stay. Two at once skip each other's rows. */
export async function removeOldViews(db: Db, day: string) {
  await db.$executeRaw`
    delete from inspiration_views where ctid = any(array(
      select ctid from inspiration_views where day <= ${day}::date - ${KEEP_DAYS}::int
      limit ${CLEAN_AT_ONCE} for update skip locked
    ))`;
}
