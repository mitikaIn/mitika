import tailwindcss from "@tailwindcss/vite";
import { env } from "std-env";

import meta from "./i18n/locales/en/app";
import { url } from "./package.json" with { type: "json" };

const appUrl = env.DEPLOY == "prod" ? url.prod : url.dev;

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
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
  compatibilityDate: "2026-12-29",
  css: ["~/assets/css/main.css"],
  devtools: { enabled: false },
  experimental: { viteEnvironmentApi: true },
  i18n: {
    defaultLocale: "en",
    locales: [{ code: "en", language: "en-US", files: ["en/index.ts"] }],
  },
  modules: ["@formkit/auto-animate/nuxt", "@nuxtjs/i18n"],
  nitro: { prerender: { routes: ["/manifest.webmanifest"] } },
  ssr: false,
  vite: {
    build: { target: "esnext" },
    optimizeDeps: {
      exclude: ["@sqlite.org/sqlite-wasm", "mupdf"],
      include: ["@mitikaIn/parkhi", "@mitikaIn/parkhi/logging", "@phosphor-icons/vue"],
    },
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
    worker: { format: "es" },
  },
});
