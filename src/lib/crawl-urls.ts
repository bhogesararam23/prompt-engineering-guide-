import { lessons } from "../data/lessons.ts";
import { taskGuides } from "../data/task-guides.ts";
import { rolePaths } from "../data/roles.ts";
import { productGuides } from "../data/product-guides.ts";
import { canonicalPath } from "./page-meta.ts";
import { routeHref } from "./route.ts";

/** One indexable public URL and the date its content was last reviewed. */
export type CrawlEntry = { path: string; lastmod?: string };

/**
 * Indexable public URLs for the sitemap. Search results, personal workspace
 * tools, unknown detail IDs, and the duplicate `?view=guide` alias are excluded.
 * Detail pages carry their content review date.
 */
export function crawlEntries(): CrawlEntry[] {
  const entry = (href: string, lastmod?: string): CrawlEntry => ({ path: canonicalPath(href), ...(lastmod ? { lastmod } : {}) });
  return [
    { path: "/" },
    ...lessons.map((lesson) => entry(routeHref({ view: "guide", lessonId: lesson.id }), lesson.lastReviewed)),
    entry(routeHref({ view: "tasks" })),
    ...taskGuides.map((task) => entry(routeHref({ view: "tasks", taskId: task.id }), task.lastReviewed)),
    entry(routeHref({ view: "roles" })),
    ...rolePaths.map((role) => entry(routeHref({ view: "roles", roleId: role.id }), role.lastReviewed)),
    entry(routeHref({ view: "products" })),
    ...productGuides.map((guide) => entry(routeHref({ view: "products", guideId: guide.id }), guide.lastVerified)),
    entry(routeHref({ view: "techniques" }))
  ];
}
