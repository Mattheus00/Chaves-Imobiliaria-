/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#001737",
          hover: "#15395d",
        },
        secondary: {
          DEFAULT: "#d6b069",
          hover: "#e7c88d",
          soft: "#e7c890",
        },
        accent: {
          DEFAULT: "#a5782a",
        },
        background: {
          DEFAULT: "#faf9f6",
          muted: "#eeeae2",
        },
        texto: {
          DEFAULT: "#515f70",
          muted: "#586578",
          inverse: "#e3e8ee",
          soft: "#dce4ec",
        },
        linha: {
          DEFAULT: "#d9d9d5",
        },
        danger: {
          DEFAULT: "#c0392b",
          soft: "#fdecea",
        },
        status: {
          available: "#e8f5ee",
          "available-text": "#1b6b3a",
          draft: "#eef0f2",
          "draft-text": "#5c6670",
          reserved: "#fbf0dd",
          "reserved-text": "#8a6420",
          closed: "#e6ebf0",
          "closed-text": "#4a5a6a",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "Segoe UI", "Arial", "sans-serif"],
        serif: ['"Baskervville"', "Georgia", "serif"],
      },
      maxWidth: {
        site: "1560px",
        admin: "1200px",
      },
      borderRadius: {
        card: "8px",
      },
      boxShadow: {
        finder: "0 10px 24px #00173708",
        card: "0 1px 3px #0017370a",
      },
    },
  },
  plugins: [],
};
