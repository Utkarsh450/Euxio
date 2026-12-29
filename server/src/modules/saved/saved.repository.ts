import type { Db } from '../../database/database.ts';

export async function listSaved(db: Db, userId: string): Promise<string[]> {
  const saved = await db.savedComponent.findMany({
    where: { userId },
    orderBy: [{ savedAt: 'desc' }, { slug: 'asc' }],
    select: { slug: true },
  });
  return saved.map(({ slug }) => slug);
}

/** Keeps the order of the list. What was saved before stays where it is. */
export async function addSaved(db: Db, userId: string, slugs: string[]) {
  await db.$executeRaw`
    insert into saved_components (user_id, slug, saved_at)
    select ${userId}::uuid, slug, now() + place * interval '1 microsecond'
    from unnest(${slugs}::text[]) with ordinality as list (slug, place)
    on conflict do nothing`;
}

export async function removeSaved(db: Db, userId: string, slugs: string[]) {
  await db.savedComponent.deleteMany({ where: { userId, slug: { in: slugs } } });
}
