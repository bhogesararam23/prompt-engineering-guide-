import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { buildCrawlAssets, DEFAULT_SITE_ORIGIN } from "./src/lib/crawl-assets.ts";

const crawlAssetsPlugin: Plugin = {
  name: "crawl-assets",
  apply: "build",
  generateBundle() {
    const origin = process.env.SITE_ORIGIN || DEFAULT_SITE_ORIGIN;
    if (!process.env.SITE_ORIGIN) {
      this.warn("SITE_ORIGIN is not set. robots.txt and sitemap.xml use " + DEFAULT_SITE_ORIGIN + ". Set SITE_ORIGIN to the public origin for production builds.");
    }
    const { robots, sitemap } = buildCrawlAssets(origin);
    this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
    this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
  }
};

export default defineConfig({
  plugins: [react(), crawlAssetsPlugin],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: { environment: "node", include: ["src/**/*.test.ts"] }
});
