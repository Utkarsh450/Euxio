import type { Queryable } from '../../database/database.ts';
import type { PictureType } from './inspirations.input.ts';
import type { Design, NewRequest, Review } from './inspirations.schema.ts';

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

/** Returns false when the design is already here, or waiting. */
export async function addRequest(
  db: Queryable,
  userId: string,
  slug: string,
  { title, url, idea, maker, makerUrl, picture }: NewRequest,
) {
  const { rowCount } = await db.query(
    `with added as (
       insert into inspirations (slug, source, user_id, title, url, idea, maker, maker_url)
       values ($1, 'community', $2, $3, $4, $5, $6, $7)
       on conflict (lower(url)) where status <> 'declined' do nothing returning id
     )
     insert into inspiration_pictures (inspiration_id, type, bytes) select id, $8, $9 from added`,
    [slug, userId, title, url, idea, maker, makerUrl, picture.type, picture.bytes],
  );
  return rowCount === 1;
}

interface RequestRow {
  slug: string;
  title: string;
  url: string;
  status: 'pending' | 'approved' | 'declined';
  reason: string | null;
  createdAt: Date;
}

export async function listRequests(db: Queryable, userId: string): Promise<RequestRow[]> {
  const { rows } = await db.query<RequestRow>(
    `select slug, title, url, status, reason, created_at as "createdAt" from inspirations
     where user_id = $1 order by created_at desc limit $2`,
    [userId, MOST_SHOWN],
  );
  return rows;
}

/** Who has waited longest comes first. */
export async function listWaiting(db: Queryable): Promise<Omit<Design, 'likes' | 'views'>[]> {
  const { rows } = await db.query<Omit<Design, 'likes' | 'views'>>(
    `select slug, title, url, idea, maker as by, maker_url as "byUrl"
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
