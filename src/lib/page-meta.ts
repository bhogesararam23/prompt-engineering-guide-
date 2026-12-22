/** Shared page identity and route-level metadata contract for the single-page guide. */

export const SITE_NAME = "Promptcraft";
/** Suffix shared by every route title so browser tabs and shares stay recognizable. */
export const SITE_TITLE = "Promptcraft — Prompt Engineering Guide";
export const DEFAULT_DESCRIPTION = "Learn prompt engineering with source-linked lessons, practical examples, and exercises. Practice locally with optional in-browser AI.";

/** Crawl directive exposed in `<meta name="robots">`. */
export type RobotsDirective = "index,follow" | "noindex,follow";

/** Everything the document head needs for one route. */
export type PageMeta = {
  title: string;
  description: string;
  /** Absolute canonical URL for the route. */
  canonicalUrl: string;
  /** Site-relative path and query that the canonical URL points at. */
  canonicalPath: string;
  robots: RobotsDirective;
  ogType: "website" | "article";
};

/** Accepts an absolute http(s) origin and removes any trailing path or slash. */
export function normalizeOrigin(origin: string): string {
  let parsed: URL;
  try {
    parsed = new URL(origin.trim());
  } catch {
    throw new Error("A valid http(s) origin is required for canonical URLs: " + origin);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("A valid http(s) origin is required for canonical URLs: " + origin);
  }
  return parsed.origin;
}

/** Turns a `routeHref()` query string into the site-relative canonical path. */
export function canonicalPath(href: string): string {
  return href === "?" || href === "" ? "/" : "/" + href;
}

/** Builds the absolute canonical URL for a route href on the given origin. */
export function canonicalUrl(origin: string, href: string): string {
  return normalizeOrigin(origin) + canonicalPath(href);
}
