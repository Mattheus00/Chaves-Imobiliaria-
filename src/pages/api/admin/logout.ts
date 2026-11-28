import type { APIRoute } from "astro";
import { getDb } from "@server/config/env";
import { createHandler } from "@server/http/handler";
import { redirect } from "@server/http/responses";
import { logout } from "@server/modules/auth";

export const POST: APIRoute = createHandler(async (context) => {
  const result = await logout(
    getDb(context),
    context.request,
    context.url.protocol === "https:",
  );

  return redirect("/admin/login", { "Set-Cookie": result.clearCookie });
});
