import type { APIRoute } from "astro";
import { getDb, siteUrl } from "@server/config/env";
import { getAllPublicSlugs } from "@server/modules/properties";

export const GET: APIRoute = async (context) => {
  const base = siteUrl(context);
  const db = getDb(context);
  const slugs = await getAllPublicSlugs(db);

  const staticUrls = ["", "/imoveis"].map(
    (path) => `
  <url>
    <loc>${base}${path}</loc>
    <changefreq>daily</changefreq>
    <priority>${path === "" ? "1.0" : "0.8"}</priority>
  </url>`,
  );

  const propertyUrls = slugs.map(
    (item) => `
  <url>
    <loc>${base}/imoveis/${item.slug}</loc>
    <lastmod>${item.updatedAt.slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`,
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...propertyUrls].join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
