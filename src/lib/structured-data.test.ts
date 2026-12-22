import { describe, expect, it } from "vitest";
import { lessons } from "../data/lessons";
import { taskGuides } from "../data/task-guides";
import { rolePaths } from "../data/roles";
import { productGuides } from "../data/product-guides";
import { buildPageMeta, canonicalUrl, DEFAULT_DESCRIPTION, SITE_NAME } from "./page-meta";
import { parseRoute, routeHref } from "./route";
import { applyStructuredData, buildStructuredData, serializeStructuredData } from "./structured-data";

const origin = "https://example.org";

describe("structured data for overview and section routes", () => {
  it("describes the overview as the WebSite", () => {
    expect(buildStructuredData({ origin, route: parseRoute("") })).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: "https://example.org/",
      description: DEFAULT_DESCRIPTION,
      inLanguage: "en"
    });
  });

  it("describes indexable section lists as CollectionPage values that match the page metadata", () => {
    for (const view of ["tasks", "roles", "products", "techniques"] as const) {
      const route = parseRoute(routeHref({ view }));
      const meta = buildPageMeta({ origin, route });
      expect(buildStructuredData({ origin, route })).toEqual({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: meta.title,
        description: meta.description,
        url: meta.canonicalUrl,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: "https://example.org/" }
      });
    }
  });

  it("omits structured data for search and personal workspace routes", () => {
    for (const view of ["search", "lab", "evaluation", "playground", "library", "workflows"] as const) {
      expect(buildStructuredData({ origin, route: parseRoute(routeHref({ view })) })).toBeNull();
    }
    expect(buildStructuredData({ origin, route: parseRoute("?view=search&q=context") })).toBeNull();
  });
});

describe("structured data for lesson routes", () => {
  it("describes a lesson as a LearningResource with its review date and duration", () => {
    const lesson = lessons[0];
    expect(buildStructuredData({ origin, route: parseRoute("?lesson=" + lesson.id) })).toEqual({
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: lesson.title,
      description: lesson.summary,
      url: "https://example.org/?lesson=" + lesson.id,
      learningResourceType: "Lesson",
      educationalLevel: lesson.level,
      timeRequired: "PT" + lesson.minutes + "M",
      dateModified: lesson.lastReviewed,
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: "https://example.org/" }
    });
  });

  it("resolves the bare guide alias to the first lesson", () => {
    const data = buildStructuredData({ origin, route: parseRoute("?view=guide") });
    expect(data).toMatchObject({
      "@type": "LearningResource",
      name: lessons[0].title,
      url: "https://example.org/?lesson=" + lessons[0].id
    });
  });

  it("keeps the guide CollectionPage for an explicit unknown lesson ID and the overview for unknown lesson URLs", () => {
    expect(buildStructuredData({ origin, route: { ...parseRoute("?view=guide"), lessonId: "missing-lesson" } })).toMatchObject({
      "@type": "CollectionPage",
      url: "https://example.org/?view=guide"
    });
    expect(buildStructuredData({ origin, route: parseRoute("?lesson=not-a-lesson") })).toMatchObject({
      "@type": "WebSite",
      url: "https://example.org/"
    });
  });
});

describe("structured data for task, role, and product detail routes", () => {
  it("describes a task scenario as a Scenario LearningResource", () => {
    const task = taskGuides[0];
    expect(buildStructuredData({ origin, route: parseRoute("?view=tasks&task=" + task.id) })).toMatchObject({
      "@type": "LearningResource",
      name: task.title,
      description: task.need + " " + task.recommendation,
      url: "https://example.org/?view=tasks&task=" + task.id,
      learningResourceType: "Scenario",
      dateModified: task.lastReviewed,
      inLanguage: "en"
    });
  });

  it("describes a role path as a Learning path with a duration", () => {
    const role = rolePaths[0];
    expect(buildStructuredData({ origin, route: parseRoute("?view=roles&role=" + role.id) })).toMatchObject({
      "@type": "LearningResource",
      name: role.title + " path",
      description: role.outcome,
      url: "https://example.org/?view=roles&role=" + role.id,
      learningResourceType: "Learning path",
      timeRequired: "PT" + role.minutes + "M",
      dateModified: role.lastReviewed
    });
  });

  it("describes a product guide as an Article with its verification date", () => {
    const guide = productGuides[0];
    expect(buildStructuredData({ origin, route: parseRoute("?view=products&guide=" + guide.id) })).toMatchObject({
      "@type": "Article",
      headline: guide.name + " prompting guide",
      description: guide.summary,
      url: "https://example.org/?view=products&guide=" + guide.id,
      dateModified: guide.lastVerified,
      publisher: { "@type": "Organization", name: SITE_NAME },
      inLanguage: "en"
    });
  });

  it("keeps the section CollectionPage for unknown task, role, and product IDs", () => {
    expect(buildStructuredData({ origin, route: { ...parseRoute("?view=tasks"), taskId: "missing-task" } })).toMatchObject({
      "@type": "CollectionPage",
      url: canonicalUrl(origin, "?view=tasks")
    });
    expect(buildStructuredData({ origin, route: { ...parseRoute("?view=roles"), roleId: "missing-role" } })).toMatchObject({
      "@type": "CollectionPage",
      url: canonicalUrl(origin, "?view=roles")
    });
    expect(buildStructuredData({ origin, route: { ...parseRoute("?view=products"), guideId: "missing-guide" } })).toMatchObject({
      "@type": "CollectionPage",
      url: canonicalUrl(origin, "?view=products")
    });
  });
});

describe("structured data integrity across the published catalogue", () => {
  it("gives every content detail a LearningResource or Article that matches its canonical URL and date", () => {
    const details = [
      ...lessons.map((lesson) => ({ route: parseRoute("?lesson=" + lesson.id), date: lesson.lastReviewed, type: "LearningResource" })),
      ...taskGuides.map((task) => ({ route: parseRoute("?view=tasks&task=" + task.id), date: task.lastReviewed, type: "LearningResource" })),
      ...rolePaths.map((role) => ({ route: parseRoute("?view=roles&role=" + role.id), date: role.lastReviewed, type: "LearningResource" })),
      ...productGuides.map((guide) => ({ route: parseRoute("?view=products&guide=" + guide.id), date: guide.lastVerified, type: "Article" }))
    ];
    for (const { route, date, type } of details) {
      const meta = buildPageMeta({ origin, route });
      const data = buildStructuredData({ origin, route });
      expect(data).toMatchObject({ "@context": "https://schema.org", "@type": type, url: meta.canonicalUrl, dateModified: date });
    }
  });
});

type FakeScript = { tag: string; attrs: Record<string, string>; textContent: string; setAttribute: (name: string, value: string) => void; remove: () => void };

function createFakeDocument() {
  const elements: FakeScript[] = [];
  const doc = {
    head: {
      appendChild(element: FakeScript) {
        elements.push(element);
        return element;
      }
    },
    createElement(tag: string) {
      const element: FakeScript = {
        tag,
        attrs: {},
        textContent: "",
        setAttribute(name: string, value: string) {
          element.attrs[name] = value;
        },
        remove() {
          const index = elements.indexOf(element);
          if (index >= 0) elements.splice(index, 1);
        }
      };
      return element;
    },
    querySelector(selector: string) {
      const match = /^script\[type="([^"]+)"\]$/.exec(selector);
      if (!match) return null;
      return elements.find((element) => element.tag === "script" && element.attrs.type === match[1]) ?? null;
    }
  };
  return { doc, elements };
}

describe("document head JSON-LD applier", () => {
  it("writes one script element with parseable JSON-LD", () => {
    const { doc, elements } = createFakeDocument();
    const data = buildStructuredData({ origin, route: parseRoute("?lesson=context") });
    applyStructuredData(data, doc as unknown as Document);
    expect(elements).toHaveLength(1);
    expect(elements[0].attrs.type).toBe("application/ld+json");
    expect(JSON.parse(elements[0].textContent)).toEqual(data);
  });

  it("updates the existing script in place when the route changes", () => {
    const { doc, elements } = createFakeDocument();
    applyStructuredData(buildStructuredData({ origin, route: parseRoute("?lesson=context") }), doc as unknown as Document);
    const first = elements[0];
    applyStructuredData(buildStructuredData({ origin, route: parseRoute("?view=tasks&task=classify-text") }), doc as unknown as Document);
    expect(elements).toHaveLength(1);
    expect(elements[0]).toBe(first);
    expect(JSON.parse(elements[0].textContent)).toMatchObject({ "@type": "LearningResource", learningResourceType: "Scenario" });
  });

  it("removes the script when the next route is noindex", () => {
    const { doc, elements } = createFakeDocument();
    applyStructuredData(buildStructuredData({ origin, route: parseRoute("?lesson=context") }), doc as unknown as Document);
    applyStructuredData(buildStructuredData({ origin, route: parseRoute("?view=search&q=context") }), doc as unknown as Document);
    expect(elements).toHaveLength(0);
  });

  it("escapes angle brackets so JSON-LD text cannot close its script element", () => {
    const serialized = serializeStructuredData({ "@type": "Article", headline: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toMatchObject({ headline: "</script><script>alert(1)</script>" });
  });
});
