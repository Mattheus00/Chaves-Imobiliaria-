import js from "@eslint/js";
import tseslint from "typescript-eslint";

/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    ignores: [
      "dist/**",
      ".astro/**",
      ".wrangler/**",
      "node_modules/**",
      "migrations/**",
      "tools/**",
      "design/**",
      "public/**",
      "**/*.astro",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/web/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@server", "@server/*", "**/server/**"],
              message:
                "Código em /web não pode importar de /server. Use apenas @shared.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/server/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@web", "@web/*", "**/web/**"],
              message:
                "Código em /server não pode importar de /web. Use apenas @shared.",
            },
          ],
        },
      ],
    },
  },
];
