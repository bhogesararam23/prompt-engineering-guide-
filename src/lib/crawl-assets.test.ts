import { describe, expect, it } from "vitest";
import { buildCrawlAssets, robotsTxt, sitemapXml } from "./crawl-assets";

describe("robots.txt and sitemap.xml generation", () => {
  it("allows crawling and points robots.txt at the sitemap on the normalized origin", () => {
    const robots = robotsTxt("https://example.org/");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://example.org/sitemap.xml");
    expect(robots).not.toContain("Disallow");
  });

  it("rejects an invalid origin", () => {
    expect(() => robotsTxt("not-a-url")).toThrow(/valid http\(s\) origin/);
    expect(() => sitemapXml("ftp://example.org")).toThrow(/valid http\(s\) origin/);
  });

  it("writes escaped absolute URLs and review dates for every sitemap entry", () => {
    const xml = sitemapXml("https://example.org/", [
      { path: "/" },
      { path: "/?lesson=anatomy", lastmod: "2026-10-24" },
      { path: "/?view=tasks&task=write-clearer", lastmod: "2026-10-24" }
    ]);
    expect(xml).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain("<loc>https://example.org/</loc>");
    expect(xml).toContain("<loc>https://example.org/?lesson=anatomy</loc>");
    expect(xml).toContain("<loc>https://example.org/?view=tasks&amp;task=write-clearer</loc>");
    expect(xml).toContain("<lastmod>2026-10-24</lastmod>");
    expect(xml.match(/<url>/g)).toHaveLength(3);
    expect(xml.trim().endsWith("</urlset>")).toBe(true);
  });

  it("uses the crawl inventory by default", () => {
    const { robots, sitemap } = buildCrawlAssets("https://example.org");
    expect(robots).toContain("Sitemap: https://example.org/sitemap.xml");
    expect(sitemap).toContain("<loc>https://example.org/?lesson=anatomy</loc>");
    expect(sitemap).toContain("<loc>https://example.org/?view=roles&amp;role=developer</loc>");
    expect(sitemap).toContain("<loc>https://example.org/?view=products&amp;guide=claude</loc>");
    expect(sitemap).not.toContain("view=search");
  });
});
