import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  output: "server",
  adapter: cloudflare({
    platformProxy: {
      enabled: true,
      configPath: "wrangler.jsonc",
    },
    imageService: "passthrough",
  }),
  integrations: [react(), tailwind({ applyBaseStyles: false })],
  vite: {
    resolve: {
      alias: {
        "@": path.join(root, "src"),
        "@server": path.join(root, "src/server"),
        "@web": path.join(root, "src/web"),
        "@shared": path.join(root, "src/shared"),
      },
    },
    ssr: {
      external: ["node:buffer", "node:path", "node:fs", "node:crypto"],
    },
  },
});
