import { crawlEntries, type CrawlEntry } from "./crawl-urls.ts";
import { normalizeOrigin } from "./page-meta.ts";

/** Origin used when SITE_ORIGIN is not set. Matches the local preview address. */
export const DEFAULT_SITE_ORIGIN = "http://localhost:4173";

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/**
 * robots.txt that allows crawling and points to the sitemap on the given origin.
 * Search pages carry a noindex meta tag instead of a Disallow rule, so crawlers
 * can read the directive.
 */
export function robotsTxt(origin: string): string {
  const base = normalizeOrigin(origin);
  return ["User-agent: *", "Allow: /", "", "Sitemap: " + base + "/sitemap.xml", ""].join("\n");
}

/** Sitemap XML for the indexable public URLs on the given origin. */
export function sitemapXml(origin: string, entries: CrawlEntry[] = crawlEntries()): string {
  const base = normalizeOrigin(origin);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  for (const entry of entries) {
    lines.push("  <url>");
    lines.push("    <loc>" + escapeXml(base + entry.path) + "</loc>");
    if (entry.lastmod) lines.push("    <lastmod>" + escapeXml(entry.lastmod) + "</lastmod>");
    lines.push("  </url>");
  }
  lines.push("</urlset>", "");
  return lines.join("\n");
}

/** robots.txt and sitemap.xml content for one build origin. */
export function buildCrawlAssets(origin: string, entries: CrawlEntry[] = crawlEntries()): { robots: string; sitemap: string } {
  return { robots: robotsTxt(origin), sitemap: sitemapXml(origin, entries) };
}
