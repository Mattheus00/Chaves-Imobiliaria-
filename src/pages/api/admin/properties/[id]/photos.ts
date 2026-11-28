import type { APIRoute } from "astro";
import { csrfSecret, getDb, getPhotosBucket } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { ValidationError } from "@server/http/errors";
import { jsonOk } from "@server/http/responses";
import { assertCsrf } from "@server/modules/auth";
import {
  createR2Storage,
  listPhotos,
  reorderPhotos,
  uploadPhotos,
} from "@server/modules/photos";

export const POST: APIRoute = createHandler(
  async (context) => {
    const propertyId = context.params.id;
    if (!propertyId) throw new ValidationError("ID inválido");

    const form = await context.request.formData();
    await assertCsrf(csrfSecret(context), String(form.get("csrfToken") || ""));

    const files = form
      .getAll("photos")
      .filter((f): f is File => f instanceof File);
    const thumbs = form
      .getAll("thumbs")
      .filter((f): f is File => f instanceof File);

    const storage = createR2Storage(getPhotosBucket(context));
    const photos = await uploadPhotos(
      getDb(context),
      storage,
      propertyId,
      files,
      thumbs,
    );

    return jsonOk({ photos }, 201);
  },
  { requireAuth: true },
);

export const PATCH: APIRoute = createHandler(
  async (context) => {
    const propertyId = context.params.id;
    if (!propertyId) throw new ValidationError("ID inválido");

    const body = await context.request.json();
    await assertCsrf(
      csrfSecret(context),
      (body as { csrfToken?: string }).csrfToken,
    );
    await reorderPhotos(getDb(context), propertyId, body);
    return jsonOk({ ok: true });
  },
  { requireAuth: true },
);

export const GET: APIRoute = createHandler(
  async (context) => {
    const propertyId = context.params.id;
    if (!propertyId) throw new ValidationError("ID inválido");

    const photos = await listPhotos(getDb(context), propertyId);
    return jsonOk({ photos });
  },
  { requireAuth: true },
);
