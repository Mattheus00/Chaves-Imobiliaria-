import type { APIRoute } from "astro";
import { csrfSecret, getDb } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { readBody } from "@server/http/request";
import { jsonOk } from "@server/http/responses";
import { assertCsrf } from "@server/modules/auth";
import { createProperty } from "@server/modules/properties";

export const POST: APIRoute = createHandler(
  async (context) => {
    const raw = await readBody(context.request);
    await assertCsrf(csrfSecret(context), String(raw.csrfToken || ""));
    const result = await createProperty(getDb(context), raw);
    return jsonOk(result, 201);
  },
  { requireAuth: true },
);
