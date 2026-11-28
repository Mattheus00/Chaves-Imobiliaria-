import { and, asc, count, eq } from "drizzle-orm";
import type { Db } from "../../db/client";
import { propertyPhotos, type PropertyPhoto } from "../../db/schema";

export async function countByProperty(db: Db, propertyId: string): Promise<number> {
  const [{ value }] = await db
    .select({ value: count() })
    .from(propertyPhotos)
    .where(eq(propertyPhotos.propertyId, propertyId));
  return value;
}

export async function listByProperty(
  db: Db,
  propertyId: string,
): Promise<PropertyPhoto[]> {
  return db
    .select()
    .from(propertyPhotos)
    .where(eq(propertyPhotos.propertyId, propertyId))
    .orderBy(asc(propertyPhotos.position));
}

export async function findById(
  db: Db,
  id: string,
): Promise<PropertyPhoto | null> {
  const [photo] = await db
    .select()
    .from(propertyPhotos)
    .where(eq(propertyPhotos.id, id))
    .limit(1);
  return photo ?? null;
}

export async function insertPhoto(
  db: Db,
  data: {
    id: string;
    propertyId: string;
    r2Key: string;
    position: number;
    isCover: boolean;
  },
): Promise<void> {
  await db.insert(propertyPhotos).values(data);
}

export async function updateOrder(
  db: Db,
  propertyId: string,
  photos: Array<{ id: string; position: number; isCover: boolean }>,
): Promise<void> {
  for (const photo of photos) {
    await db
      .update(propertyPhotos)
      .set({
        position: photo.position,
        isCover: photo.isCover,
      })
      .where(
        and(
          eq(propertyPhotos.id, photo.id),
          eq(propertyPhotos.propertyId, propertyId),
        ),
      );
  }
}

export async function deleteById(db: Db, id: string): Promise<void> {
  await db.delete(propertyPhotos).where(eq(propertyPhotos.id, id));
}

export async function setCover(db: Db, id: string): Promise<void> {
  await db
    .update(propertyPhotos)
    .set({ isCover: true })
    .where(eq(propertyPhotos.id, id));
}

export function thumbKeyFromFull(r2Key: string): string {
  if (r2Key.endsWith("-thumb.webp")) return r2Key;
  return r2Key.replace(/\.webp$/i, "-thumb.webp");
}
