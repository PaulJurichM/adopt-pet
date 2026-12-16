import type { APIRoute } from "astro";

const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

// Lets volunteers add the admin to the phone's home screen as an app.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: "Ищут дом — кабинет",
      short_name: "Ищут дом",
      description: "Кабинет волонтёров каталога takemehome.top",
      start_url: `${base}admin/`,
      scope: `${base}admin/`,
      display: "standalone",
      background_color: "#f5f6f8",
      theme_color: "#0b7f73",
      icons: [
        { src: `${base}admin-icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any maskable" },
        { src: `${base}admin-icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
