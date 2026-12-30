import tailwindcss from "@tailwindcss/vite";
import { env } from "std-env";

import meta from "./i18n/locales/en/app";
import { url } from "./package.json" with { type: "json" };

const appUrl = env.DEPLOY == "prod" ? url.prod : url.dev;

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-29",
  ssr: false,
  devtools: { enabled: false },
  modules: ["@formkit/auto-animate/nuxt", "@nuxtjs/i18n"],
  css: ["~/assets/css/main.css"],
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: meta.name,
      link: [
        { rel: "icon", href: "/icon.png" },
        { rel: "manifest", href: "/manifest.webmanifest" },
      ],
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "color-scheme", content: "light dark" },
        { name: "description", content: meta.description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: appUrl },
        { property: "og:title", content: meta.name },
        { property: "og:description", content: meta.description },
        { property: "og:image", content: new URL("/icon.png", appUrl).toString() },
      ],
    },
  },
  i18n: {
    defaultLocale: "en",
    locales: [{ code: "en", language: "en-US", files: ["en/index.ts"] }],
  },
  experimental: { viteEnvironmentApi: true },
  nitro: { prerender: { routes: ["/manifest.webmanifest"] } },
  vite: {
    build: { target: "esnext" },
    plugins: [
      tailwindcss(),
      {
        name: "crossOriginIsolation",
        configureServer(server) {
          server.middlewares.use((_req, res, next) => {
            res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
            res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
            next();
          });
        },
      },
    ],
    optimizeDeps: {
      exclude: ["@sqlite.org/sqlite-wasm", "mupdf"],
      include: ["@mitikaIn/parkhi", "@mitikaIn/parkhi/logging", "@phosphor-icons/vue"],
    },
    worker: { format: "es" },
  },
});
