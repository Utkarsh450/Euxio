import type { Db } from '../../database/database.ts';
import { Prisma } from '../../database/generated/client.ts';
import type { ByteRange } from './inspirations.range.ts';
import { designSelect, shown, toDesign } from './inspirations.repository.ts';
import {
  statusSchema,
  type Design,
  type DesignChange,
  type NewRequest,
  type OwnRequest,
  type Review,
} from './inspirations.schema.ts';

const MOST_SHOWN = 20;

/** Holds on to the person, so two requests at once can't both be the last one allowed. */
export async function countWaiting(db: Db, userId: string): Promise<number> {
  await db.$queryRaw`select 1 from users where id = ${userId}::uuid for no key update`;
  return db.inspiration.count({ where: { userId, status: 'pending' } });
}

export async function addRequest(
  db: Db,
  userId: string,
  slug: string,
  { title, maker, makerUrl, picture, video }: NewRequest,
) {
  await db.inspiration.create({
    data: {
      slug,
      source: 'community',
      userId,
      title,
      maker,
      makerUrl,
      picture: { create: picture },
      ...(video && { video: { create: video } }),
    },
    select: { id: true },
  });
}

type RequestRow = Omit<OwnRequest, 'createdAt'> & { createdAt: Date };

export async function listRequests(db: Db, userId: string): Promise<RequestRow[]> {
  const rows = await db.inspiration.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: MOST_SHOWN,
    select: { slug: true, title: true, status: true, reason: true, createdAt: true },
  });
  return rows.map((row) => ({ ...row, status: statusSchema.parse(row.status) }));
}

/** Who has waited longest comes first. */
export async function listWaiting(db: Db): Promise<Omit<Design, 'likes' | 'views'>[]> {
  const rows = await db.inspiration.findMany({
    where: { status: 'pending' },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    take: MOST_SHOWN,
    select: designSelect,
  });
  return rows.map(toDesign);
}

/** Also takes down a design that was approved before. Returns false when there is nothing to decide. */
export async function decide(db: Db, adminId: string, slug: string, review: Review) {
  const now = new Date();
  const isApproved = review.decision === 'approve';
  const { count } = await db.inspiration.updateMany({
    where: {
      slug,
      source: 'community',
      status: isApproved ? 'pending' : { in: ['pending', 'approved'] },
    },
    data: {
      status: isApproved ? 'approved' : 'declined',
      reason: isApproved ? null : review.reason,
      reviewedBy: adminId,
      reviewedAt: now,
      approvedAt: isApproved ? now : null,
    },
  });
  if (count === 0) return false;
  if (!isApproved) {
    // What we don't show, we don't keep.
    await db.inspirationPicture.deleteMany({ where: { inspiration: { slug } } });
    await db.inspirationVideo.deleteMany({ where: { inspiration: { slug } } });
  }
  return true;
}

export async function findPicture(db: Db, slug: string) {
  const found = await db.inspirationPicture.findFirst({
    where: { inspiration: { slug } },
    select: { type: true, bytes: true, inspiration: { select: { userId: true, status: true } } },
  });
  if (!found) return null;
  const { inspiration, ...picture } = found;
  return {
    ...picture,
    userId: inspiration.userId,
    isPublic: inspiration.status === 'approved',
  };
}

interface VideoRow {
  id: string;
  type: string;
  size: number;
  userId: string | null;
  isPublic: boolean;
}

/** Everything about a video but the video. */
export async function findVideo(db: Db, slug: string): Promise<VideoRow | null> {
  const [found] = await db.$queryRaw<VideoRow[]>`
    select id, type, octet_length(bytes) as size, user_id as "userId", status = 'approved' as "isPublic"
    from inspirations join inspiration_videos on inspiration_id = id where slug = ${slug}`;
  return found ?? null;
}

/** Reads one part, both ends included. Null when the video is gone by now. */
export async function readVideo(db: Db, id: string, { from, to }: ByteRange) {
  const [found] = await db.$queryRaw<{ bytes: Uint8Array }[]>`
    select substring(bytes from ${from + 1}::int for ${to - from + 1}::int) as bytes
    from inspiration_videos where inspiration_id = ${id}::uuid`;
  return found?.bytes ?? null;
}

const TAKEN = 'P2002';

/** Changes a design that everyone sees. Our own picks stay as they are. */
export async function changeDesign(
  db: Db,
  slug: string,
  change: DesignChange,
): Promise<'changed' | 'missing' | 'taken'> {
  try {
    const { count } = await db.inspiration.updateMany({ where: { slug, ...shown }, data: change });
    return count === 1 ? 'changed' : 'missing';
  } catch (error) {
    // Another design has this address already.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === TAKEN) {
      return 'taken';
    }
    throw error;
  }
}

/** For good, with its picture, video, likes and views. Returns false when there is none. */
export async function deleteDesign(db: Db, slug: string): Promise<boolean> {
  const { count } = await db.inspiration.deleteMany({ where: { slug, ...shown } });
  return count === 1;
}
