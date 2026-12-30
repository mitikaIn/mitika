import app from "@@/i18n/locales/en/app";
import themes from "daisyui/theme/object";
import { defineHandler } from "nuxt/server";

export default defineHandler((event) => {
  event.res.headers.set("content-type", "application/json");

  const manifest = {
    id: "/",
    name: app.name,
    short_name: app.name,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: themes.dracula["--color-base-100"],
    theme_color: themes.dracula["--color-base-100"],
    icons: [
      { src: "/icons/iconTransparent192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/iconTransparent512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/iconBackground512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };

  return manifest;
});
