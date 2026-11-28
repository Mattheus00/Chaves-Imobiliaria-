import type { APIRoute } from "astro";
import { csrfSecret, getDb, getPhotosBucket } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { ValidationError } from "@server/http/errors";
import { readBody } from "@server/http/request";
import { jsonOk } from "@server/http/responses";
import { assertCsrf } from "@server/modules/auth";
import { deleteProperty, updateProperty } from "@server/modules/properties";
import {
  createR2Storage,
  deleteAllForProperty,
} from "@server/modules/photos";

export const PUT: APIRoute = createHandler(
  async (context) => {
    const id = context.params.id;
    if (!id) throw new ValidationError("ID inválido");

    const raw = await readBody(context.request);
    await assertCsrf(csrfSecret(context), String(raw.csrfToken || ""));
    const result = await updateProperty(getDb(context), id, raw);
    return jsonOk(result);
  },
  { requireAuth: true },
);

export const DELETE: APIRoute = createHandler(
  async (context) => {
    const id = context.params.id;
    if (!id) throw new ValidationError("ID inválido");

    const csrfHeader = context.request.headers.get("x-csrf-token");
    let csrfToken = csrfHeader;
    if (!csrfToken) {
      try {
        const body = (await context.request.json()) as { csrfToken?: string };
        csrfToken = body.csrfToken || null;
      } catch {
        csrfToken = null;
      }
    }

    await assertCsrf(csrfSecret(context), csrfToken);

    const db = getDb(context);
    const storage = createR2Storage(getPhotosBucket(context));
    await deleteAllForProperty(db, storage, id);
    await deleteProperty(db, id);

    return jsonOk({ ok: true });
  },
  { requireAuth: true },
);
