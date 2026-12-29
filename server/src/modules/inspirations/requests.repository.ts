import type { Queryable } from '../../database/database.ts';
import type { PictureType, VideoType } from './inspirations.input.ts';
import { HAS_VIDEO } from './inspirations.repository.ts';
import { DatabaseError } from 'pg';
import type { ByteRange } from './inspirations.range.ts';
import type { Design, DesignChange, NewRequest, Review } from './inspirations.schema.ts';

const MOST_SHOWN = 20;

/** Holds on to the person, so two requests at once can't both be the last one allowed. */
export async function countWaiting(db: Queryable, userId: string): Promise<number> {
  await db.query('select 1 from users where id = $1 for no key update', [userId]);
  const { rows } = await db.query<{ count: number }>(
    `select count(*)::int as count from inspirations where user_id = $1 and status = 'pending'`,
    [userId],
  );
  return rows[0]?.count ?? 0;
}

export async function addRequest(
  db: Queryable,
  userId: string,
  slug: string,
  { title, maker, makerUrl, picture, video }: NewRequest,
) {
  const { rows } = await db.query<{ id: string }>(
    `with added as (
       insert into inspirations (slug, source, user_id, title, maker, maker_url)
       values ($1, 'community', $2, $3, $4, $5)
       returning id
     )
     insert into inspiration_pictures (inspiration_id, type, bytes) select id, $6, $7 from added
     returning inspiration_id as id`,
    [slug, userId, title, maker, makerUrl, picture.type, picture.bytes],
  );
  const id = rows[0]?.id;
  if (id && video) {
    await db.query(
      'insert into inspiration_videos (inspiration_id, type, bytes) values ($1, $2, $3)',
      [id, video.type, video.bytes],
    );
  }
}

interface RequestRow {
  slug: string;
  title: string;
  status: 'pending' | 'approved' | 'declined';
  reason: string | null;
  createdAt: Date;
}

export async function listRequests(db: Queryable, userId: string): Promise<RequestRow[]> {
  const { rows } = await db.query<RequestRow>(
    `select slug, title, status, reason, created_at as "createdAt" from inspirations
     where user_id = $1 order by created_at desc limit $2`,
    [userId, MOST_SHOWN],
  );
  return rows;
}

/** Who has waited longest comes first. */
export async function listWaiting(db: Queryable): Promise<Omit<Design, 'likes' | 'views'>[]> {
  const { rows } = await db.query<Omit<Design, 'likes' | 'views'>>(
    `select slug, title, url, idea, maker as by, maker_url as "byUrl", ${HAS_VIDEO}
     from inspirations where status = 'pending'
     order by created_at, id limit $1`,
    [MOST_SHOWN],
  );
  return rows;
}

/** Also takes down a design that was approved before. Returns false when there is nothing to decide. */
export async function decide(db: Queryable, adminId: string, slug: string, review: Review) {
  const approved = review.decision === 'approve';
  const { rows } = await db.query<{ id: string }>(
    `update inspirations set status = $3, reason = $4, reviewed_by = $1, reviewed_at = now(),
       approved_at = case when $3 = 'approved' then now() end
     where slug = $2 and source = 'community'
       and (status = 'pending' or (status = 'approved' and $3 = 'declined'))
     returning id`,
    [adminId, slug, approved ? 'approved' : 'declined', approved ? null : review.reason],
  );
  const id = rows[0]?.id;
  if (id && !approved) {
    // What we don't show, we don't keep.
    await db.query('delete from inspiration_pictures where inspiration_id = $1', [id]);
    await db.query('delete from inspiration_videos where inspiration_id = $1', [id]);
  }
  return id !== undefined;
}

export async function findPicture(db: Queryable, slug: string) {
  const { rows } = await db.query<{
    type: PictureType;
    bytes: Buffer;
    userId: string | null;
    isPublic: boolean;
  }>(
    `select type, bytes, user_id as "userId", status = 'approved' as "isPublic"
     from inspirations join inspiration_pictures on inspiration_id = id where slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

/** Everything about a video but the video. */
export async function findVideo(db: Queryable, slug: string) {
  const { rows } = await db.query<{
    id: string;
    type: VideoType;
    size: number;
    userId: string | null;
    isPublic: boolean;
  }>(
    `select id, type, octet_length(bytes) as size, user_id as "userId",
       status = 'approved' as "isPublic"
     from inspirations join inspiration_videos on inspiration_id = id where slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

/** Reads one part, both ends included. Null when the video is gone by now. */
export async function readVideo(db: Queryable, id: string, { from, to }: ByteRange) {
  const { rows } = await db.query<{ bytes: Buffer }>(
    'select substring(bytes from $2 for $3) as bytes from inspiration_videos where inspiration_id = $1',
    [id, from + 1, to - from + 1],
  );
  return rows[0]?.bytes ?? null;
}

const TAKEN = '23505';

/** Changes a design that everyone sees. Our own picks live in the code, so they are left alone. */
export async function changeDesign(
  db: Queryable,
  slug: string,
  { title, maker, makerUrl, url, idea }: DesignChange,
): Promise<'changed' | 'missing' | 'taken'> {
  try {
    const { rowCount } = await db.query(
      `update inspirations set title = $2, maker = $3, maker_url = $4, url = $5, idea = $6
       where slug = $1 and source = 'community' and status = 'approved'`,
      [slug, title, maker, makerUrl, url, idea],
    );
    return rowCount === 1 ? 'changed' : 'missing';
  } catch (error) {
    // Another design has this address already.
    if (error instanceof DatabaseError && error.code === TAKEN) return 'taken';
    throw error;
  }
}

/** For good, with its picture, video, likes and views. Returns false when there is none. */
export async function deleteDesign(db: Queryable, slug: string): Promise<boolean> {
  const { rowCount } = await db.query(
    `delete from inspirations where slug = $1 and source = 'community' and status = 'approved'`,
    [slug],
  );
  return rowCount === 1;
}
