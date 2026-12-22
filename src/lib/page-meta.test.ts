import { describe, expect, it } from "vitest";
import { lessons } from "../data/lessons";
import { taskGuides } from "../data/task-guides";
import { rolePaths } from "../data/roles";
import { productGuides } from "../data/product-guides";
import { crawlEntries } from "./crawl-urls";
import { applyPageMeta, buildPageMeta, canonicalPath, canonicalUrl, DEFAULT_DESCRIPTION, normalizeOrigin, SITE_NAME, SITE_TITLE } from "./page-meta";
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
    // The bare guide alias canonicalizes to the first lesson and is covered by the lesson tests.
    const views: Array<Exclude<View, "overview" | "guide">> = ["tasks", "roles", "products", "search", "techniques", "lab", "evaluation", "playground", "library", "workflows"];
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

describe("lesson route metadata", () => {
  const origin = "https://example.org";

  it("publishes the lesson title, summary, canonical lesson URL, and article type", () => {
    expect(buildPageMeta({ origin, route: parseRoute("?lesson=zero-shot") })).toEqual({
      title: "Zero-shot prompting · " + SITE_TITLE,
      description: "Give a clear instruction without examples, then evaluate the result.",
      canonicalPath: "/?lesson=zero-shot",
      canonicalUrl: "https://example.org/?lesson=zero-shot",
      robots: "index,follow",
      ogType: "article"
    });
  });

  it("resolves the bare guide alias to the first lesson", () => {
    const meta = buildPageMeta({ origin, route: parseRoute("?view=guide") });
    expect(meta.title).toBe(lessons[0].title + " · " + SITE_TITLE);
    expect(meta.canonicalPath).toBe("/?lesson=" + lessons[0].id);
    expect(meta.canonicalUrl).toBe(origin + "/?lesson=" + lessons[0].id);
    expect(meta.robots).toBe("index,follow");
    expect(meta.ogType).toBe("article");
  });

  it("falls back to the overview when a lesson URL names an unknown lesson", () => {
    const meta = buildPageMeta({ origin, route: parseRoute("?lesson=not-a-lesson") });
    expect(meta.title).toBe(SITE_TITLE);
    expect(meta.canonicalPath).toBe("/");
    expect(meta.canonicalUrl).toBe(origin + "/");
    expect(meta.robots).toBe("index,follow");
  });

  it("falls back to the learning guide when an explicit lesson ID is unknown", () => {
    const meta = buildPageMeta({ origin, route: { ...parseRoute("?view=guide"), lessonId: "missing-lesson" } });
    expect(meta.title).toBe("Learning guide · " + SITE_TITLE);
    expect(meta.canonicalPath).toBe("/?view=guide");
    expect(meta.robots).toBe("index,follow");
  });
});

describe("task scenario route metadata", () => {
  const origin = "https://example.org";

  it("publishes a unique title, need, canonical task URL, and article type", () => {
    expect(buildPageMeta({ origin, route: parseRoute("?view=tasks&task=classify-text") })).toMatchObject({
      title: "Classify or label text · Learn by task · " + SITE_TITLE,
      description: "Assign consistent labels to reviews, feedback, or short messages. Start with a direct instruction and a small, fixed label set.",
      canonicalPath: "/?view=tasks&task=classify-text",
      canonicalUrl: "https://example.org/?view=tasks&task=classify-text",
      robots: "index,follow",
      ogType: "article"
    });
  });

  it("keeps the task list metadata for unknown scenario IDs", () => {
    const meta = buildPageMeta({ origin, route: { ...parseRoute("?view=tasks"), taskId: "missing-task" } });
    expect(meta.title).toBe("Learn by task · " + SITE_TITLE);
    expect(meta.canonicalPath).toBe("/?view=tasks");
    expect(meta.robots).toBe("index,follow");
  });
});

describe("role path route metadata", () => {
  const origin = "https://example.org";

  it("publishes the role title, outcome, canonical role URL, and article type", () => {
    expect(buildPageMeta({ origin, route: parseRoute("?view=roles&role=developer") })).toMatchObject({
      title: "Software developer path · " + SITE_TITLE,
      description: "Ask for changes with clear acceptance criteria, give the right context, and verify results by running them.",
      canonicalPath: "/?view=roles&role=developer",
      canonicalUrl: "https://example.org/?view=roles&role=developer",
      robots: "index,follow",
      ogType: "article"
    });
  });

  it("keeps the profession list metadata for unknown role IDs", () => {
    const meta = buildPageMeta({ origin, route: { ...parseRoute("?view=roles"), roleId: "missing-role" } });
    expect(meta.title).toBe("Learn by profession · " + SITE_TITLE);
    expect(meta.canonicalPath).toBe("/?view=roles");
    expect(meta.robots).toBe("index,follow");
  });
});

describe("product guide route metadata", () => {
  const origin = "https://example.org";

  it("publishes the product name, summary, canonical guide URL, and article type", () => {
    expect(buildPageMeta({ origin, route: parseRoute("?view=products&guide=claude") })).toMatchObject({
      title: "Claude prompting guide · " + SITE_TITLE,
      description: "Anthropic's assistant, positioned around careful long-form writing, document work, and analysis, available in chat and through an API.",
      canonicalPath: "/?view=products&guide=claude",
      canonicalUrl: "https://example.org/?view=products&guide=claude",
      robots: "index,follow",
      ogType: "article"
    });
  });

  it("keeps the AI tool list metadata for unknown guide IDs", () => {
    const meta = buildPageMeta({ origin, route: { ...parseRoute("?view=products"), guideId: "missing-guide" } });
    expect(meta.title).toBe("Learn by AI · " + SITE_TITLE);
    expect(meta.canonicalPath).toBe("/?view=products");
    expect(meta.robots).toBe("index,follow");
  });
});

describe("crawl directives for search and workspace routes", () => {
  const origin = "https://example.org";

  it("marks search result routes noindex and keeps the canonical free of the query", () => {
    const meta = buildPageMeta({ origin, route: parseRoute("?view=search&q=context") });
    expect(meta.title).toBe("Search · " + SITE_TITLE);
    expect(meta.robots).toBe("noindex,follow");
    expect(meta.canonicalPath).toBe("/?view=search");
    expect(meta.canonicalUrl).toBe("https://example.org/?view=search");
  });

  it("marks personal workspace tools noindex and learning sections indexable", () => {
    for (const view of ["lab", "evaluation", "playground", "library", "workflows"] as const) {
      expect(buildPageMeta({ origin, route: parseRoute(routeHref({ view })) }).robots).toBe("noindex,follow");
    }
    for (const view of ["guide", "tasks", "roles", "products", "techniques"] as const) {
      expect(buildPageMeta({ origin, route: parseRoute(routeHref({ view })) }).robots).toBe("index,follow");
    }
  });
});

class FakeElement {
  attrs: Record<string, string> = {};
  constructor(public tag: string) {}
  setAttribute(name: string, value: string) {
    this.attrs[name] = value;
  }
}

function createFakeDocument() {
  const nodes: FakeElement[] = [];
  const doc = {
    title: "",
    nodes,
    head: { appendChild(element: FakeElement) { nodes.push(element); return element; } },
    createElement(tag: string) { return new FakeElement(tag); },
    querySelector(selector: string) {
      const match = /^([a-z]+)\[([a-z-]+)="([^"]+)"\]$/i.exec(selector);
      if (!match) return null;
      const [, tag, attribute, value] = match;
      return nodes.find((node) => node.tag === tag && node.attrs[attribute] === value) ?? null;
    }
  };
  return doc;
}

describe("document head applier", () => {
  it("writes the title, description, robots, canonical URL, and Open Graph tags", () => {
    const doc = createFakeDocument();
    const meta = buildPageMeta({ origin: "https://example.org", route: parseRoute("?lesson=context") });
    applyPageMeta(meta, doc as unknown as Document);
    expect(doc.title).toBe(meta.title);
    expect(doc.querySelector('meta[name="description"]')?.attrs.content).toBe(meta.description);
    expect(doc.querySelector('meta[name="robots"]')?.attrs.content).toBe("index,follow");
    expect(doc.querySelector('meta[property="og:title"]')?.attrs.content).toBe(meta.title);
    expect(doc.querySelector('meta[property="og:description"]')?.attrs.content).toBe(meta.description);
    expect(doc.querySelector('meta[property="og:url"]')?.attrs.content).toBe("https://example.org/?lesson=context");
    expect(doc.querySelector('meta[property="og:type"]')?.attrs.content).toBe("article");
    expect(doc.querySelector('meta[property="og:site_name"]')?.attrs.content).toBe(SITE_NAME);
    expect(doc.querySelector('link[rel="canonical"]')?.attrs.href).toBe("https://example.org/?lesson=context");
  });

  it("updates existing head tags in place when the route changes", () => {
    const doc = createFakeDocument();
    applyPageMeta(buildPageMeta({ origin: "https://example.org", route: parseRoute("?lesson=context") }), doc as unknown as Document);
    const countBefore = doc.nodes.length;
    applyPageMeta(buildPageMeta({ origin: "https://example.org", route: parseRoute("?view=tasks&task=classify-text") }), doc as unknown as Document);
    expect(doc.nodes.length).toBe(countBefore);
    expect(doc.title).toContain("Classify or label text");
    expect(doc.querySelector('link[rel="canonical"]')?.attrs.href).toBe("https://example.org/?view=tasks&task=classify-text");
    expect(doc.nodes.filter((node) => node.tag === "link")).toHaveLength(1);
    expect(doc.nodes.filter((node) => node.tag === "meta")).toHaveLength(7);
  });
});

describe("metadata integrity across the published catalogue", () => {
  const origin = "https://example.org";

  it("gives every lesson, task, role, and product detail a unique indexable article head", () => {
    const detailRoutes = [
      ...lessons.map((lesson) => ({ route: parseRoute("?lesson=" + lesson.id), expected: "/?lesson=" + lesson.id })),
      ...taskGuides.map((task) => ({ route: parseRoute("?view=tasks&task=" + task.id), expected: "/?view=tasks&task=" + task.id })),
      ...rolePaths.map((role) => ({ route: parseRoute("?view=roles&role=" + role.id), expected: "/?view=roles&role=" + role.id })),
      ...productGuides.map((guide) => ({ route: parseRoute("?view=products&guide=" + guide.id), expected: "/?view=products&guide=" + guide.id }))
    ];
    const metas = detailRoutes.map(({ route, expected }) => {
      const meta = buildPageMeta({ origin, route });
      expect(meta.canonicalPath).toBe(expected);
      expect(meta.canonicalUrl).toBe(origin + expected);
      expect(meta.robots).toBe("index,follow");
      expect(meta.ogType).toBe("article");
      expect(meta.description.length).toBeGreaterThan(20);
      return meta;
    });
    expect(new Set(metas.map((meta) => meta.title)).size).toBe(metas.length);
    expect(new Set(metas.map((meta) => meta.canonicalPath)).size).toBe(metas.length);
  });

  it("includes every overview, section list, and detail canonical path in the crawl inventory", () => {
    const indexPath = (route: ReturnType<typeof parseRoute>) => buildPageMeta({ origin, route }).canonicalPath;
    const crawlPaths = new Set(crawlEntries().map((entry) => entry.path));
    const indexable = [
      parseRoute(""),
      parseRoute("?view=tasks"),
      parseRoute("?view=roles"),
      parseRoute("?view=products"),
      parseRoute("?view=techniques"),
      ...lessons.map((lesson) => parseRoute("?lesson=" + lesson.id)),
      ...taskGuides.map((task) => parseRoute("?view=tasks&task=" + task.id)),
      ...rolePaths.map((role) => parseRoute("?view=roles&role=" + role.id)),
      ...productGuides.map((guide) => parseRoute("?view=products&guide=" + guide.id))
    ];
    for (const route of indexable) expect(crawlPaths.has(indexPath(route))).toBe(true);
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
