import type { APIRoute } from "astro";
import { csrfSecret, getDb } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { ValidationError } from "@server/http/errors";
import { jsonOk } from "@server/http/responses";
import { login } from "@server/modules/auth";

export const POST: APIRoute = createHandler(async (context) => {
  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    throw new ValidationError("JSON inválido");
  }

  const result = await login(getDb(context), body, {
    csrfSecret: csrfSecret(context),
    request: context.request,
    secure: context.url.protocol === "https:",
  });

  return jsonOk({ ok: true }, 200, { "Set-Cookie": result.sessionCookie });
});
