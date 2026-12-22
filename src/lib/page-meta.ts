import { lessons } from "../data/lessons.ts";
import { taskGuides } from "../data/task-guides.ts";
import { rolePaths } from "../data/roles.ts";
import { productGuides } from "../data/product-guides.ts";
import { routeHref, type RouteState, type View } from "./route.ts";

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

export type BuildPageMetaInput = { origin: string; route: RouteState };

/** Views that hold query-specific results or private workspace state and should not be indexed. */
const NOINDEX_VIEWS: ReadonlySet<View> = new Set<View>(["search", "lab", "evaluation", "playground", "library", "workflows"]);

type SectionIdentity = { label: string; description: string };

const SECTIONS: Record<Exclude<View, "overview">, SectionIdentity> = {
  guide: { label: "Learning guide", description: "Short modules with practical examples, trade-offs, and evaluation advice." },
  tasks: { label: "Learn by task", description: "Worked weak-versus-improved prompt scenarios for writing, studying, research, coding, data analysis, business, marketing, and everyday work." },
  roles: { label: "Learn by profession", description: "Profession-based routes through the prompt engineering lessons for students, developers, writers, marketers, researchers, and founders." },
  products: { label: "Learn by AI", description: "Model-specific prompting differences for ChatGPT, Claude, Gemini, Copilot, DeepSeek, Qwen, Mistral, and more, linked to official documentation." },
  search: { label: "Search", description: "One local search across lessons, scenarios, profession paths, and AI product guides. Nothing leaves this browser." },
  techniques: { label: "Techniques", description: "A sourced library of prompt engineering techniques with steps, examples, trade-offs, and failure modes." },
  lab: { label: "Prompt Lab", description: "Assemble prompts from reusable parts and validate them without calling an LLM." },
  evaluation: { label: "Evaluation bench", description: "Run repeatable test cases against your prompt and inspect exact-match results without a hosted LLM." },
  playground: { label: "Local playground", description: "Optional browser-based generation with a local model. No hosted LLM API key or endpoint is configured." },
  library: { label: "My library", description: "Saved prompts stay in this browser profile. Export a backup to move them to another device." },
  workflows: { label: "Graph & loops", description: "Build, validate, and run prompt workflows with bounded loops and human-review steps." }
};

/** Route-level title, description, canonical URL, and crawl directive for one view. */
export function buildPageMeta({ origin, route }: BuildPageMetaInput): PageMeta {
  if (route.view === "overview") {
    return {
      title: SITE_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalPath: "/",
      canonicalUrl: canonicalUrl(origin, "?"),
      robots: "index,follow",
      ogType: "website"
    };
  }
  if (route.view === "guide") {
    // The app renders the first lesson for the bare ?view=guide alias, so the
    // alias publishes that lesson's metadata and canonical lesson URL.
    const lesson = lessons.find((item) => item.id === (route.lessonId || lessons[0].id));
    if (lesson) {
      const href = routeHref({ view: "guide", lessonId: lesson.id });
      const path = canonicalPath(href);
      return {
        title: lesson.title + " · " + SITE_TITLE,
        description: lesson.summary,
        canonicalPath: path,
        canonicalUrl: canonicalUrl(origin, href),
        robots: "index,follow",
        ogType: "article"
      };
    }
  }
  if (route.view === "tasks" && route.taskId) {
    const task = taskGuides.find((item) => item.id === route.taskId);
    if (task) {
      const href = routeHref({ view: "tasks", taskId: task.id });
      const path = canonicalPath(href);
      return {
        title: task.title + " · Learn by task · " + SITE_TITLE,
        description: task.need + " " + task.recommendation,
        canonicalPath: path,
        canonicalUrl: canonicalUrl(origin, href),
        robots: "index,follow",
        ogType: "article"
      };
    }
  }
  if (route.view === "roles" && route.roleId) {
    const role = rolePaths.find((item) => item.id === route.roleId);
    if (role) {
      const href = routeHref({ view: "roles", roleId: role.id });
      const path = canonicalPath(href);
      return {
        title: role.title + " path · " + SITE_TITLE,
        description: role.outcome,
        canonicalPath: path,
        canonicalUrl: canonicalUrl(origin, href),
        robots: "index,follow",
        ogType: "article"
      };
    }
  }
  if (route.view === "products" && route.guideId) {
    const guide = productGuides.find((item) => item.id === route.guideId);
    if (guide) {
      const href = routeHref({ view: "products", guideId: guide.id });
      const path = canonicalPath(href);
      return {
        title: guide.name + " prompting guide · " + SITE_TITLE,
        description: guide.summary,
        canonicalPath: path,
        canonicalUrl: canonicalUrl(origin, href),
        robots: "index,follow",
        ogType: "article"
      };
    }
  }
  const section = SECTIONS[route.view];
  const href = routeHref({ view: route.view });
  const path = canonicalPath(href);
  return {
    title: section.label + " · " + SITE_TITLE,
    description: section.description,
    canonicalPath: path,
    canonicalUrl: canonicalUrl(origin, href),
    robots: NOINDEX_VIEWS.has(route.view) ? "noindex,follow" : "index,follow",
    ogType: "website"
  };
}

function upsertMeta(doc: Document, attribute: "name" | "property", key: string, content: string): void {
  let element = doc.querySelector('meta[' + attribute + '="' + key + '"]') as HTMLMetaElement | null;
  if (!element) {
    element = doc.createElement("meta");
    element.setAttribute(attribute, key);
    doc.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(doc: Document, href: string): void {
  let link = doc.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = doc.createElement("link");
    link.setAttribute("rel", "canonical");
    doc.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/** Applies route metadata to the document head: title, description, robots, canonical, and Open Graph tags. */
export function applyPageMeta(meta: PageMeta, doc: Document = document): void {
  doc.title = meta.title;
  upsertMeta(doc, "name", "description", meta.description);
  upsertMeta(doc, "name", "robots", meta.robots);
  upsertMeta(doc, "property", "og:title", meta.title);
  upsertMeta(doc, "property", "og:description", meta.description);
  upsertMeta(doc, "property", "og:url", meta.canonicalUrl);
  upsertMeta(doc, "property", "og:type", meta.ogType);
  upsertMeta(doc, "property", "og:site_name", SITE_NAME);
  upsertCanonical(doc, meta.canonicalUrl);
}
