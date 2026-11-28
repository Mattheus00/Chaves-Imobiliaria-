import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  like,
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";
import type { Db } from "../../db/client";
import {
  properties,
  propertyPhotos,
  type Property,
  type PropertyPhoto,
} from "../../db/schema";
import type { PropertyFiltersDto } from "@shared/dto";
import type { PropertyInput } from "./properties.schema";

function publicVisibility() {
  return and(
    ne(properties.status, "draft"),
    ne(properties.status, "sold"),
    ne(properties.status, "rented"),
  );
}

export async function findMany(
  db: Db,
  filters: PropertyFiltersDto = {},
): Promise<{
  items: Array<Property & { coverKey: string | null }>;
  total: number;
  page: number;
  pageSize: number;
}> {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 9;
  const offset = (page - 1) * pageSize;

  const conditions = [];
  if (!filters.includeHidden) conditions.push(publicVisibility());
  if (filters.featuredOnly) conditions.push(eq(properties.featured, true));
  if (filters.type)
    conditions.push(eq(properties.type, filters.type as Property["type"]));
  if (filters.purpose)
    conditions.push(
      eq(properties.purpose, filters.purpose as Property["purpose"]),
    );
  if (filters.neighborhood)
    conditions.push(like(properties.neighborhood, `%${filters.neighborhood}%`));
  if (filters.minPrice !== undefined)
    conditions.push(gte(properties.price, filters.minPrice));
  if (filters.maxPrice !== undefined)
    conditions.push(lte(properties.price, filters.maxPrice));
  if (filters.bedrooms !== undefined)
    conditions.push(gte(properties.bedrooms, filters.bedrooms));
  if (filters.q) {
    const term = `%${filters.q}%`;
    conditions.push(
      or(
        like(properties.title, term),
        like(properties.neighborhood, term),
        like(properties.city, term),
        like(properties.description, term),
      ),
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [totalRow] = await db
    .select({ value: count() })
    .from(properties)
    .where(where);

  const rows = await db
    .select({
      property: properties,
      coverKey: propertyPhotos.r2Key,
    })
    .from(properties)
    .leftJoin(
      propertyPhotos,
      and(
        eq(propertyPhotos.propertyId, properties.id),
        eq(propertyPhotos.isCover, true),
      ),
    )
    .where(where)
    .orderBy(desc(properties.featured), desc(properties.updatedAt))
    .limit(pageSize)
    .offset(offset);

  return {
    items: rows.map((r) => ({ ...r.property, coverKey: r.coverKey })),
    total: totalRow?.value ?? 0,
    page,
    pageSize,
  };
}

export async function findBySlug(db: Db, slug: string) {
  const [property] = await db
    .select()
    .from(properties)
    .where(eq(properties.slug, slug))
    .limit(1);
  if (!property) return null;

  const photos = await db
    .select()
    .from(propertyPhotos)
    .where(eq(propertyPhotos.propertyId, property.id))
    .orderBy(asc(propertyPhotos.position));

  return { property, photos };
}

export async function findById(db: Db, id: string) {
  const [property] = await db
    .select()
    .from(properties)
    .where(eq(properties.id, id))
    .limit(1);
  if (!property) return null;

  const photos = await db
    .select()
    .from(propertyPhotos)
    .where(eq(propertyPhotos.propertyId, property.id))
    .orderBy(asc(propertyPhotos.position));

  return { property, photos };
}

export async function findNeighborhoods(db: Db): Promise<string[]> {
  const rows = await db
    .selectDistinct({ neighborhood: properties.neighborhood })
    .from(properties)
    .where(publicVisibility())
    .orderBy(asc(properties.neighborhood));
  return rows.map((r) => r.neighborhood);
}

export async function findPublicSlugs(
  db: Db,
): Promise<Array<{ slug: string; updatedAt: string }>> {
  return db
    .select({ slug: properties.slug, updatedAt: properties.updatedAt })
    .from(properties)
    .where(publicVisibility());
}

export async function insertProperty(
  db: Db,
  data: PropertyInput & { id: string; slug: string },
): Promise<void> {
  await db.insert(properties).values({
    id: data.id,
    slug: data.slug,
    title: data.title,
    description: data.description,
    type: data.type,
    purpose: data.purpose,
    price: data.price,
    neighborhood: data.neighborhood,
    city: data.city,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    parking: data.parking,
    areaM2: data.areaM2,
    status: data.status,
    featured: data.featured,
  });
}

export async function updateProperty(
  db: Db,
  id: string,
  data: PropertyInput & { slug: string },
): Promise<void> {
  await db
    .update(properties)
    .set({
      slug: data.slug,
      title: data.title,
      description: data.description,
      type: data.type,
      purpose: data.purpose,
      price: data.price,
      neighborhood: data.neighborhood,
      city: data.city,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      parking: data.parking,
      areaM2: data.areaM2,
      status: data.status,
      featured: data.featured,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(properties.id, id));
}

export async function updateStatus(
  db: Db,
  id: string,
  status: Property["status"],
): Promise<Property["status"] | null> {
  const [updated] = await db
    .update(properties)
    .set({
      status,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(properties.id, id))
    .returning({ status: properties.status });
  return updated?.status ?? null;
}

export async function updateFeatured(
  db: Db,
  id: string,
  featured: boolean,
): Promise<void> {
  await db
    .update(properties)
    .set({
      featured,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(properties.id, id));
}

export async function deleteProperty(db: Db, id: string): Promise<void> {
  await db.delete(properties).where(eq(properties.id, id));
}

export async function touchUpdatedAt(db: Db, id: string): Promise<void> {
  await db
    .update(properties)
    .set({ updatedAt: sql`(datetime('now'))` })
    .where(eq(properties.id, id));
}

export async function resolveUniqueSlug(
  db: Db,
  base: string,
  excludeId?: string,
): Promise<string> {
  let candidate = base || "imovel";
  let i = 1;
  while (true) {
    const [existing] = await db
      .select({ id: properties.id })
      .from(properties)
      .where(eq(properties.slug, candidate))
      .limit(1);
    if (!existing || existing.id === excludeId) return candidate;
    i += 1;
    candidate = `${base}-${i}`;
  }
}

export type AdminPropertyListItem = Property & {
  coverKey: string | null;
  photoCount: number;
};

export type AdminPropertyStats = {
  total: number;
  available: number;
  draft: number;
  featured: number;
};

export async function listAllAdmin(
  db: Db,
): Promise<AdminPropertyListItem[]> {
  const rows = await db
    .select({
      property: properties,
      coverKey: propertyPhotos.r2Key,
    })
    .from(properties)
    .leftJoin(
      propertyPhotos,
      and(
        eq(propertyPhotos.propertyId, properties.id),
        eq(propertyPhotos.isCover, true),
      ),
    )
    .orderBy(desc(properties.updatedAt));

  const countRows = await db
    .select({
      propertyId: propertyPhotos.propertyId,
      value: count(),
    })
    .from(propertyPhotos)
    .groupBy(propertyPhotos.propertyId);

  const countMap = new Map(
    countRows.map((r) => [r.propertyId, r.value] as const),
  );

  return rows.map((r) => ({
    ...r.property,
    coverKey: r.coverKey ?? null,
    photoCount: Number(countMap.get(r.property.id) ?? 0),
    featured: Boolean(r.property.featured),
    price: Number(r.property.price),
    bedrooms: Number(r.property.bedrooms),
    bathrooms: Number(r.property.bathrooms),
    areaM2: Number(r.property.areaM2),
    parking: Number(r.property.parking),
  }));
}

export async function getAdminStats(db: Db): Promise<AdminPropertyStats> {
  // Uma única query evita saturar o proxy local do D1 (várias counts em paralelo
  // estavam causando "fetch failed" intermitente no /admin).
  const [row] = await db
    .select({
      total: count(),
      available: sql<number>`sum(case when ${properties.status} = 'available' then 1 else 0 end)`,
      draft: sql<number>`sum(case when ${properties.status} = 'draft' then 1 else 0 end)`,
      featured: sql<number>`sum(case when ${properties.featured} = 1 then 1 else 0 end)`,
    })
    .from(properties);

  return {
    total: Number(row?.total ?? 0),
    available: Number(row?.available ?? 0),
    draft: Number(row?.draft ?? 0),
    featured: Number(row?.featured ?? 0),
  };
}

export type { Property, PropertyPhoto };
