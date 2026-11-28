import type { APIRoute } from "astro";
import { csrfSecret, getDb } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { ValidationError } from "@server/http/errors";
import { jsonOk } from "@server/http/responses";
import { assertCsrf } from "@server/modules/auth";
import { updatePropertyFeatured } from "@server/modules/properties";

export const PATCH: APIRoute = createHandler(
  async (context) => {
    const id = context.params.id;
    if (!id) throw new ValidationError("ID inválido");

    const body = await context.request.json();
    await assertCsrf(
      csrfSecret(context),
      (body as { csrfToken?: string }).csrfToken,
    );

    const result = await updatePropertyFeatured(getDb(context), id, body);
    return jsonOk({ ok: true, featured: result.featured });
  },
  { requireAuth: true },
);
