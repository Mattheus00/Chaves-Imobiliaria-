import type { APIRoute } from "astro";
import { csrfSecret, getDb, getPhotosBucket } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { ValidationError } from "@server/http/errors";
import { jsonOk } from "@server/http/responses";
import { assertCsrf } from "@server/modules/auth";
import { createR2Storage, deletePhoto } from "@server/modules/photos";

export const DELETE: APIRoute = createHandler(
  async (context) => {
    const id = context.params.id;
    if (!id) throw new ValidationError("ID inválido");

    const csrfToken =
      context.request.headers.get("x-csrf-token") ||
      (
        (await context.request.json().catch(() => ({}))) as {
          csrfToken?: string;
        }
      ).csrfToken;

    await assertCsrf(csrfSecret(context), csrfToken);

    const storage = createR2Storage(getPhotosBucket(context));
    await deletePhoto(getDb(context), storage, id);

    return jsonOk({ ok: true });
  },
  { requireAuth: true },
);
