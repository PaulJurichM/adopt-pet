import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

// GitHub Pages project site. The owner's user site has a custom domain (malari.me),
// so this repo is served at https://malari.me/adopt-pet/
// When a custom domain is connected, set SITE_URL to it and BASE_PATH to "/".
const site = process.env.SITE_URL || "https://malari.me";
const base = process.env.BASE_PATH || "/adopt-pet";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  integrations: [preact()],
  build: { format: "directory" },
});
