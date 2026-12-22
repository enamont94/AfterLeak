import { defineConfig } from "vite";

// The page's strict policy blocks the inline styles and socket that the
// development server needs. It is lifted there only: builds keep it.
export default defineConfig({
  plugins: [
    {
      name: "no-policy-in-development",
      apply: "serve",
      transformIndexHtml: {
        order: "pre",
        handler(html, { server }) {
          return server
            ? html.replace(
                /<meta\s+http-equiv="Content-Security-Policy"[\s\S]*?\/>/,
                "",
              )
            : html;
        },
      },
    },
  ],
});
