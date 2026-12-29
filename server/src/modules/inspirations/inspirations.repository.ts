import type { Queryable } from '../../database/database.ts';
import type { Cursor } from '../../shared/cursor.ts';
import type { Counts, Design } from './inspirations.schema.ts';

const MOST_LIKED = 1000;
/** Yesterday still matters while midnight passes. */
const KEEP_DAYS = 2;
const CLEAN_AT_ONCE = 1000;

/** Finds it by its key, so it costs a list next to nothing. */
export const HAS_VIDEO = `exists (
  select 1 from inspiration_videos where inspiration_id = inspirations.id
) as "hasVideo"`;

type DesignRow = Design & { id: string; time: string };

export async function listTeam(db: Queryable): Promise<Counts[]> {
  const { rows } = await db.query<Counts>(
    `select slug, likes, views::float8 as views from inspirations
     where source = 'team' and status = 'approved' order by slug`,
  );
  return rows;
}

/** One page, from the place where the last one ended. */
export async function listCommunity(
  db: Queryable,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<DesignRow[]> {
  const { rows } = await db.query<DesignRow>(
    `select id, slug, title, url, idea, maker as by, maker_url as "byUrl", ${HAS_VIDEO}, likes,
       views::float8 as views, (extract(epoch from approved_at) * 1000000)::bigint::text as time
     from inspirations
     where status = 'approved' and source = 'community'
       and ($1::bigint is null
         or (approved_at, id)
           < (timestamptz 'epoch' + $1::bigint * interval '1 microsecond', $2::uuid))
     order by approved_at desc, id desc
     limit $3`,
    [after?.time ?? null, after?.id ?? null, limit],
  );
  return rows;
}

/** One that everyone may see, or null. */
export async function findDesign(db: Queryable, slug: string): Promise<Design | null> {
  const { rows } = await db.query<Design>(
    `select slug, title, url, idea, maker as by, maker_url as "byUrl", ${HAS_VIDEO}, likes,
       views::float8 as views
     from inspirations
     where slug = $1 and status = 'approved' and source = 'community'`,
    [slug],
  );
  return rows[0] ?? null;
}

export async function listLiked(db: Queryable, userId: string): Promise<string[]> {
  const { rows } = await db.query<{ slug: string }>(
    `select slug from inspiration_likes
     join inspirations on inspirations.id = inspiration_id
     where inspiration_likes.user_id = $1 and status = 'approved'
     order by inspiration_likes.created_at desc limit $2`,
    [userId, MOST_LIKED],
  );
  return rows.map(({ slug }) => slug);
}

const changes = {
  add: `insert into inspiration_likes (user_id, inspiration_id) select $1, id from design
        on conflict do nothing returning inspiration_id`,
  remove: `delete from inspiration_likes using design
           where user_id = $1 and inspiration_id = design.id returning inspiration_id`,
} as const;

/**
 * Changes the like and its count in one step, so the two can't drift apart. Doing it twice changes
 * nothing. Returns the new count, or null when there is no such design.
 */
export async function changeLike(db: Queryable, userId: string, slug: string, liked: boolean) {
  const { rows } = await db.query<{ likes: number }>(
    `with design as (select id, likes from inspirations where slug = $2 and status = 'approved'),
       changed as (${liked ? changes.add : changes.remove}),
       counted as (
         update inspirations set likes = likes + $3
         where id in (select inspiration_id from changed) returning likes
       )
     select coalesce((select likes from counted), likes) as likes from design`,
    [userId, slug, liked ? 1 : -1],
  );
  return rows[0]?.likes ?? null;
}

/**
 * Counts a person once a day for each design, all in one query. The rows are taken in the same
 * order every time, so two visitors at once wait for each other instead of blocking each other.
 */
export async function addViews(db: Queryable, slugs: string[], viewer: Buffer, day: string) {
  const { rowCount } = await db.query(
    `with seen as (
       insert into inspiration_views (day, inspiration_id, viewer)
       select $3, id, $2 from inspirations
       where slug = any($1::text[]) and status = 'approved' order by id
       on conflict do nothing returning inspiration_id
     ), locked as (
       select id from inspirations where id in (select inspiration_id from seen)
       order by id for no key update
     )
     update inspirations set views = views + 1 from locked where inspirations.id = locked.id`,
    [slugs, viewer, day],
  );
  return rowCount ?? 0;
}

/** Forgets who was here on earlier days. The counts stay. Two at once skip each other's rows. */
export async function removeOldViews(db: Queryable, day: string) {
  await db.query(
    `delete from inspiration_views where ctid = any(array(
       select ctid from inspiration_views where day <= $1::date - $2::int
       limit $3 for update skip locked
     ))`,
    [day, KEEP_DAYS, CLEAN_AT_ONCE],
  );
}
