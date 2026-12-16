import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

// Served from GitHub Pages on its own domain: https://takemehome.top/
// (repository variables SITE_URL / BASE_PATH override these).
const site = process.env.SITE_URL || "https://takemehome.top";
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  integrations: [preact()],
  build: { format: "directory" },
});
