import { z } from "zod";
import type { APIContext, AstroGlobal } from "astro";
import { createDb, type Db } from "../db/client";

type Ctx = APIContext | AstroGlobal;

const envSchema = z.object({
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  PUBLIC_WHATSAPP_NUMBER: z.string().optional(),
  CSRF_SECRET: z.string().optional(),
  PUBLIC_SITE_URL: z.string().optional(),
});

export type AppBindings = {
  DB: D1Database;
  PHOTOS: R2Bucket;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  PUBLIC_WHATSAPP_NUMBER?: string;
  CSRF_SECRET?: string;
  PUBLIC_SITE_URL?: string;
};

export function getBindings(ctx: Ctx): AppBindings {
  return ctx.locals.runtime.env as AppBindings;
}

export function getDb(ctx: Ctx): Db {
  return createDb(getBindings(ctx).DB);
}

export function getPhotosBucket(ctx: Ctx): R2Bucket {
  return getBindings(ctx).PHOTOS;
}

export function siteUrl(ctx: Ctx): string {
  const fromEnv =
    getBindings(ctx).PUBLIC_SITE_URL ||
    import.meta.env.PUBLIC_SITE_URL ||
    ctx.url.origin;
  return fromEnv.replace(/\/$/, "");
}

export function whatsappNumber(ctx: Ctx): string {
  return (
    getBindings(ctx).PUBLIC_WHATSAPP_NUMBER ||
    import.meta.env.PUBLIC_WHATSAPP_NUMBER ||
    ""
  );
}

export function csrfSecret(ctx: Ctx): string {
  const secret = getBindings(ctx).CSRF_SECRET;
  if (!secret) throw new Error("Defina CSRF_SECRET antes de acessar o painel.");
  return secret;
}

export function parsePublicEnv(raw: Record<string, unknown>) {
  return envSchema.parse(raw);
}
