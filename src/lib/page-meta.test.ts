import { describe, expect, it } from "vitest";
import { buildPageMeta, canonicalPath, canonicalUrl, DEFAULT_DESCRIPTION, normalizeOrigin, SITE_TITLE } from "./page-meta";
import { parseRoute, routeHref, type View } from "./route";

describe("page metadata for overview and section routes", () => {
  const origin = "https://example.org/";

  it("uses the shared site identity for the overview", () => {
    expect(buildPageMeta({ origin, route: parseRoute("") })).toEqual({
      title: SITE_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalPath: "/",
      canonicalUrl: "https://example.org/",
      robots: "index,follow",
      ogType: "website"
    });
  });

  it("gives every section a descriptive title, description, and canonical query URL", () => {
    expect(buildPageMeta({ origin, route: parseRoute("?view=techniques") })).toMatchObject({
      title: "Techniques · " + SITE_TITLE,
      canonicalPath: "/?view=techniques",
      canonicalUrl: "https://example.org/?view=techniques",
      robots: "index,follow",
      ogType: "website"
    });
    const views: Array<Exclude<View, "overview">> = ["guide", "tasks", "roles", "products", "search", "techniques", "lab", "evaluation", "playground", "library", "workflows"];
    for (const view of views) {
      const href = routeHref({ view });
      const meta = buildPageMeta({ origin, route: parseRoute(href) });
      expect(meta.title).toContain(SITE_TITLE);
      expect(meta.title).not.toBe(SITE_TITLE);
      expect(meta.description.length).toBeGreaterThan(20);
      expect(meta.canonicalPath).toBe(canonicalPath(href));
      expect(meta.canonicalUrl).toBe(origin.replace(/\/$/, "") + canonicalPath(href));
    }
  });
});

describe("canonical URL helpers", () => {
  it("normalizes absolute http(s) origins and drops trailing paths or slashes", () => {
    expect(normalizeOrigin("https://example.org/")).toBe("https://example.org");
    expect(normalizeOrigin("http://127.0.0.1:4173/")).toBe("http://127.0.0.1:4173");
    expect(normalizeOrigin(" https://example.org/some/path ")).toBe("https://example.org");
  });

  it("rejects missing or non-http origins", () => {
    expect(() => normalizeOrigin("")).toThrow(/valid http\(s\) origin/);
    expect(() => normalizeOrigin("ftp://example.org")).toThrow(/valid http\(s\) origin/);
    expect(() => normalizeOrigin("not a url")).toThrow(/valid http\(s\) origin/);
  });

  it("maps route query hrefs to site-relative canonical paths", () => {
    expect(canonicalPath("?")).toBe("/");
    expect(canonicalPath("")).toBe("/");
    expect(canonicalPath("?lesson=anatomy")).toBe("/?lesson=anatomy");
    expect(canonicalUrl("https://example.org/", "?view=tasks&task=write-clearer")).toBe("https://example.org/?view=tasks&task=write-clearer");
  });
});
