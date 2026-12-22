import { lessons } from "../data/lessons.ts";
import { taskGuides } from "../data/task-guides.ts";
import { rolePaths } from "../data/roles.ts";
import { productGuides } from "../data/product-guides.ts";
import { buildPageMeta, canonicalUrl, DEFAULT_DESCRIPTION, SITE_NAME } from "./page-meta.ts";
import { routeHref, type RouteState } from "./route.ts";

/** JSON-LD object for one route. Values come from the same typed data as the page. */
export type StructuredData = Record<string, unknown>;
export type BuildStructuredDataInput = { origin: string; route: RouteState };

const CONTEXT = "https://schema.org";
const SCRIPT_SELECTOR = 'script[type="application/ld+json"]';

function website(origin: string): StructuredData {
  return { "@type": "WebSite", name: SITE_NAME, url: canonicalUrl(origin, "?") };
}

function resource(origin: string, fields: StructuredData): StructuredData {
  return { "@context": CONTEXT, ...fields, inLanguage: "en", isPartOf: website(origin) };
}

/**
 * Builds matching JSON-LD for an indexable route and returns null for noindex
 * views. Detail routes use the typed content dates as `dateModified`; list
 * routes use a CollectionPage. Unknown detail IDs resolve exactly like
 * `buildPageMeta`, so the structured data never describes a different page
 * than the metadata and the rendered view.
 */
export function buildStructuredData({ origin, route }: BuildStructuredDataInput): StructuredData | null {
  const meta = buildPageMeta({ origin, route });
  if (meta.robots !== "index,follow") return null;

  if (route.view === "overview") {
    return {
      "@context": CONTEXT,
      "@type": "WebSite",
      name: SITE_NAME,
      url: meta.canonicalUrl,
      description: DEFAULT_DESCRIPTION,
      inLanguage: "en"
    };
  }

  if (route.view === "guide") {
    // The bare ?view=guide alias renders the first lesson, so it describes that lesson.
    const lesson = lessons.find((item) => item.id === (route.lessonId || lessons[0].id));
    if (lesson) {
      return resource(origin, {
        "@type": "LearningResource",
        name: lesson.title,
        description: lesson.summary,
        url: canonicalUrl(origin, routeHref({ view: "guide", lessonId: lesson.id })),
        learningResourceType: "Lesson",
        educationalLevel: lesson.level,
        timeRequired: "PT" + lesson.minutes + "M",
        dateModified: lesson.lastReviewed
      });
    }
  }

  if (route.view === "tasks" && route.taskId) {
    const task = taskGuides.find((item) => item.id === route.taskId);
    if (task) {
      return resource(origin, {
        "@type": "LearningResource",
        name: task.title,
        description: task.need + " " + task.recommendation,
        url: canonicalUrl(origin, routeHref({ view: "tasks", taskId: task.id })),
        learningResourceType: "Scenario",
        dateModified: task.lastReviewed
      });
    }
  }

  if (route.view === "roles" && route.roleId) {
    const role = rolePaths.find((item) => item.id === route.roleId);
    if (role) {
      return resource(origin, {
        "@type": "LearningResource",
        name: role.title + " path",
        description: role.outcome,
        url: canonicalUrl(origin, routeHref({ view: "roles", roleId: role.id })),
        learningResourceType: "Learning path",
        timeRequired: "PT" + role.minutes + "M",
        dateModified: role.lastReviewed
      });
    }
  }

  if (route.view === "products" && route.guideId) {
    const guide = productGuides.find((item) => item.id === route.guideId);
    if (guide) {
      return resource(origin, {
        "@type": "Article",
        headline: guide.name + " prompting guide",
        description: guide.summary,
        url: canonicalUrl(origin, routeHref({ view: "products", guideId: guide.id })),
        dateModified: guide.lastVerified,
        publisher: { "@type": "Organization", name: SITE_NAME }
      });
    }
  }

  return {
    "@context": CONTEXT,
    "@type": "CollectionPage",
    name: meta.title,
    description: meta.description,
    url: meta.canonicalUrl,
    inLanguage: "en",
    isPartOf: website(origin)
  };
}

/** Serializes JSON-LD and escapes "<" so the data cannot close its script element. */
export function serializeStructuredData(data: StructuredData): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Writes, updates, or removes the single route JSON-LD script in the document head. */
export function applyStructuredData(data: StructuredData | null, doc: Document = document): void {
  const existing = doc.querySelector(SCRIPT_SELECTOR) as HTMLScriptElement | null;
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing ?? doc.createElement("script");
  if (!existing) {
    script.setAttribute("type", "application/ld+json");
    doc.head.appendChild(script);
  }
  script.textContent = serializeStructuredData(data);
}
