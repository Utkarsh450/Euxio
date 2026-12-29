import type { Queryable } from '../../database/database.ts';

export async function listSaved(db: Queryable, userId: string): Promise<string[]> {
  const { rows } = await db.query<{ slug: string }>(
    'select slug from saved_components where user_id = $1 order by saved_at desc, slug',
    [userId],
  );
  return rows.map(({ slug }) => slug);
}

/** Keeps the order of the list. What was saved before stays where it is. */
export async function addSaved(db: Queryable, userId: string, slugs: string[]) {
  await db.query(
    `insert into saved_components (user_id, slug, saved_at)
     select $1, slug, now() + place * interval '1 microsecond'
     from unnest($2::text[]) with ordinality as list (slug, place)
     on conflict do nothing`,
    [userId, slugs],
  );
}

export async function removeSaved(db: Queryable, userId: string, slugs: string[]) {
  await db.query('delete from saved_components where user_id = $1 and slug = any($2::text[])', [
    userId,
    slugs,
  ]);
}
