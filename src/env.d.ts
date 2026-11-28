/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

interface Env {
  DB: D1Database;
  PHOTOS: R2Bucket;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  PUBLIC_WHATSAPP_NUMBER?: string;
  CSRF_SECRET?: string;
  PUBLIC_SITE_URL?: string;
}

declare namespace App {
  interface Locals extends Runtime {
    admin: {
      id: string;
      email: string;
    } | null;
    csrfToken: string;
  }
}

interface ImportMetaEnv {
  readonly PUBLIC_WHATSAPP_NUMBER: string;
  readonly PUBLIC_SITE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
