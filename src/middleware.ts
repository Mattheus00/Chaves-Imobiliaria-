import { defineMiddleware } from "astro:middleware";
import { createDb } from "@server/db/client";
import { csrfSecret } from "@server/config/env";
import {
  createCsrfToken,
  getAdminFromSession,
  getSessionIdFromCookie,
} from "@server/modules/auth";

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const isAdminRoute =
    pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  const isLoginPage = pathname === "/admin/login";
  const isLoginApi = pathname === "/api/admin/login";

  const db = createDb(context.locals.runtime.env.DB);
  const sessionId = getSessionIdFromCookie(
    context.request.headers.get("cookie"),
  );
  const admin = await getAdminFromSession(db, sessionId);
  context.locals.admin = admin;

  if (isAdminRoute && !isLoginPage && !isLoginApi && !admin) {
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Não autenticado" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    return context.redirect(
      `/admin/login?next=${encodeURIComponent(pathname)}`,
    );
  }

  if (isLoginPage && admin) {
    return context.redirect("/admin");
  }

  context.locals.csrfToken = isAdminRoute
    ? await createCsrfToken(csrfSecret(context))
    : "";

  return next();
});
