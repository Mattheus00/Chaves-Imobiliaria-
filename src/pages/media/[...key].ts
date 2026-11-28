import type { APIRoute } from "astro";
import { getPhotosBucket } from "@server/config/env";
import { createR2Storage, serveObject } from "@server/modules/photos";

export const GET: APIRoute = async (context) => {
  const keyParam = context.params.key;
  if (!keyParam) {
    return new Response("Not found", { status: 404 });
  }

  const key = Array.isArray(keyParam) ? keyParam.join("/") : keyParam;
  const storage = createR2Storage(getPhotosBucket(context));
  return serveObject(storage, key);
};
