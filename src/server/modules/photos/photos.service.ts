import { z } from "zod";
import { PHOTO_CONTENT_TYPE } from "@shared/constants";
import type { Db } from "../../db/client";
import { NotFoundError, ValidationError } from "../../http/errors";
import { createId } from "../../utils/id";
import { getPropertyById, touchProperty } from "../properties";
import * as repo from "./photos.repository";
import {
  assertPhotoQuota,
  assertValidWebpFile,
} from "./photos.validation";
import type { FileStorage } from "./storage/storage.interface";

export const photoReorderSchema = z.object({
  csrfToken: z.string().min(10),
  photos: z
    .array(
      z.object({
        id: z.string().min(1),
        position: z.number().int().min(0),
        isCover: z.boolean(),
      }),
    )
    .min(1),
});

export type UploadedPhoto = {
  id: string;
  r2Key: string;
  position: number;
  isCover: boolean;
};

function fullKey(propertyId: string, id: string): string {
  return `properties/${propertyId}/${id}.webp`;
}

function thumbKey(propertyId: string, id: string): string {
  return `properties/${propertyId}/${id}-thumb.webp`;
}

export async function listPhotos(db: Db, propertyId: string) {
  return repo.listByProperty(db, propertyId);
}

export async function uploadPhotos(
  db: Db,
  storage: FileStorage,
  propertyId: string,
  files: File[],
  thumbs: File[] = [],
): Promise<UploadedPhoto[]> {
  const property = await getPropertyById(db, propertyId);
  if (!property) throw new NotFoundError("Imóvel não encontrado");
  if (!files.length) throw new ValidationError("Nenhuma foto enviada");

  const existingCount = await repo.countByProperty(db, propertyId);
  assertPhotoQuota(existingCount, files.length);

  const created: UploadedPhoto[] = [];
  let position = existingCount;

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    const buffer = await assertValidWebpFile(file);
    const id = createId();
    const key = fullKey(propertyId, id);

    await storage.put(key, buffer, {
      contentType: PHOTO_CONTENT_TYPE,
      customMetadata: { originalName: file.name },
    });

    const thumb = thumbs[i];
    if (thumb) {
      const thumbBuffer = await assertValidWebpFile(thumb);
      await storage.put(thumbKey(propertyId, id), thumbBuffer, {
        contentType: PHOTO_CONTENT_TYPE,
        customMetadata: { originalName: thumb.name, role: "thumb" },
      });
    }

    const isCover = existingCount === 0 && created.length === 0;
    await repo.insertPhoto(db, {
      id,
      propertyId,
      r2Key: key,
      position,
      isCover,
    });

    created.push({ id, r2Key: key, position, isCover });
    position += 1;
  }

  await touchProperty(db, propertyId);
  return created;
}

export async function reorderPhotos(
  db: Db,
  propertyId: string,
  raw: unknown,
): Promise<void> {
  const parsed = photoReorderSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError("Dados inválidos", parsed.error.flatten());
  }

  const coverCount = parsed.data.photos.filter((p) => p.isCover).length;
  if (coverCount !== 1) {
    throw new ValidationError("Defina exatamente uma foto de capa");
  }

  await repo.updateOrder(db, propertyId, parsed.data.photos);
}

export async function deletePhoto(
  db: Db,
  storage: FileStorage,
  photoId: string,
): Promise<void> {
  const photo = await repo.findById(db, photoId);
  if (!photo) throw new NotFoundError("Foto não encontrada");

  await storage.delete(photo.r2Key);
  await storage.delete(repo.thumbKeyFromFull(photo.r2Key));
  await repo.deleteById(db, photoId);

  if (photo.isCover) {
    const remaining = await repo.listByProperty(db, photo.propertyId);
    const next = remaining[0];
    if (next) await repo.setCover(db, next.id);
  }

  await touchProperty(db, photo.propertyId);
}

export async function deleteAllForProperty(
  db: Db,
  storage: FileStorage,
  propertyId: string,
): Promise<void> {
  const photos = await repo.listByProperty(db, propertyId);
  await Promise.all(
    photos.flatMap((p) => [
      storage.delete(p.r2Key),
      storage.delete(repo.thumbKeyFromFull(p.r2Key)),
    ]),
  );
}

export async function serveObject(
  storage: FileStorage,
  key: string,
): Promise<Response> {
  if (!key || key.includes("..") || key.startsWith("/")) {
    return new Response("Invalid key", { status: 400 });
  }

  const object = await storage.get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": object.contentType || PHOTO_CONTENT_TYPE,
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  if (object.httpEtag) {
    headers.set("ETag", object.httpEtag);
  }

  return new Response(object.body, { headers });
}
