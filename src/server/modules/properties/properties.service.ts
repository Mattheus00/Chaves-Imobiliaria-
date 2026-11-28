import type { Db } from "../../db/client";
import { NotFoundError, ValidationError } from "../../http/errors";
import { createId, slugify } from "../../utils/id";
import type { PropertyFiltersDto, PropertyStatus } from "@shared/dto";
import {
  featuredUpdateSchema,
  propertyInputSchema,
  statusUpdateSchema,
  type PropertyInput,
} from "./properties.schema";
import * as repo from "./properties.repository";
import type { PropertyDetail, PropertyPhoto } from "./properties.types";
import type {
  AdminPropertyListItem,
  AdminPropertyStats,
} from "./properties.repository";

export function ensureSingleCover(photos: PropertyPhoto[]): PropertyPhoto[] {
  if (!photos.length) return photos;
  const hasCover = photos.some((p) => p.isCover);
  if (hasCover) return photos;
  return photos.map((p, i) => ({ ...p, isCover: i === 0 }));
}

export async function listProperties(db: Db, filters: PropertyFiltersDto = {}) {
  return repo.findMany(db, filters);
}

export async function getPropertyBySlug(
  db: Db,
  slug: string,
): Promise<PropertyDetail | null> {
  const result = await repo.findBySlug(db, slug);
  if (!result) return null;
  return {
    property: result.property,
    photos: ensureSingleCover(result.photos),
  };
}

export async function getPropertyById(
  db: Db,
  id: string,
): Promise<PropertyDetail | null> {
  const result = await repo.findById(db, id);
  if (!result) return null;
  return {
    property: result.property,
    photos: ensureSingleCover(result.photos),
  };
}

export async function listNeighborhoods(db: Db): Promise<string[]> {
  return repo.findNeighborhoods(db);
}

export async function getAllPublicSlugs(db: Db) {
  return repo.findPublicSlugs(db);
}

export async function listAdminProperties(
  db: Db,
): Promise<AdminPropertyListItem[]> {
  return repo.listAllAdmin(db);
}

export async function getAdminPropertyStats(
  db: Db,
): Promise<AdminPropertyStats> {
  return repo.getAdminStats(db);
}

function parsePropertyInput(raw: unknown): PropertyInput {
  const parsed = propertyInputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos", parsed.error.flatten());
  }
  return parsed.data;
}

export async function createProperty(
  db: Db,
  raw: unknown,
): Promise<{ id: string; slug: string }> {
  const data = parsePropertyInput(raw);
  let slug = data.slug || slugify(data.title);
  slug = await repo.resolveUniqueSlug(db, slug);
  const id = createId();
  await repo.insertProperty(db, { ...data, id, slug });
  return { id, slug };
}

export async function updateProperty(
  db: Db,
  id: string,
  raw: unknown,
): Promise<{ id: string; slug: string }> {
  const existing = await repo.findById(db, id);
  if (!existing) throw new NotFoundError("Imóvel não encontrado");

  const data = parsePropertyInput(raw);
  const slug = await repo.resolveUniqueSlug(
    db,
    data.slug || slugify(data.title),
    id,
  );
  await repo.updateProperty(db, id, { ...data, slug });
  return { id, slug };
}

export async function updatePropertyStatus(
  db: Db,
  id: string,
  raw: unknown,
): Promise<{ status: PropertyStatus }> {
  const parsed = statusUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos", parsed.error.flatten());
  }
  const status = await repo.updateStatus(db, id, parsed.data.status);
  if (!status) throw new NotFoundError("Imóvel não encontrado");
  return { status };
}

export async function updatePropertyFeatured(
  db: Db,
  id: string,
  raw: unknown,
): Promise<{ featured: boolean }> {
  const parsed = featuredUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos", parsed.error.flatten());
  }
  const existing = await repo.findById(db, id);
  if (!existing) throw new NotFoundError("Imóvel não encontrado");
  await repo.updateFeatured(db, id, parsed.data.featured);
  return { featured: parsed.data.featured };
}

export async function deleteProperty(db: Db, id: string): Promise<void> {
  const existing = await repo.findById(db, id);
  if (!existing) throw new NotFoundError("Imóvel não encontrado");
  await repo.deleteProperty(db, id);
}

export async function touchProperty(db: Db, id: string): Promise<void> {
  await repo.touchUpdatedAt(db, id);
}

export { resolveUniqueSlug } from "./properties.repository";
