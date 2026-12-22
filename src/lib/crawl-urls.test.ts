import { describe, expect, it } from "vitest";
import { lessons } from "../data/lessons";
import { taskGuides } from "../data/task-guides";
import { rolePaths } from "../data/roles";
import { productGuides } from "../data/product-guides";
import { crawlEntries } from "./crawl-urls";

describe("crawl URL inventory", () => {
  it("lists the overview, learning sections, and every detail page once", () => {
    const entries = crawlEntries();
    const paths = entries.map((entry) => entry.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain("/");
    expect(paths).toContain("/?view=tasks");
    expect(paths).toContain("/?view=roles");
    expect(paths).toContain("/?view=products");
    expect(paths).toContain("/?view=techniques");
    for (const lesson of lessons) expect(paths).toContain("/?lesson=" + lesson.id);
    for (const task of taskGuides) expect(paths).toContain("/?view=tasks&task=" + task.id);
    for (const role of rolePaths) expect(paths).toContain("/?view=roles&role=" + role.id);
    for (const guide of productGuides) expect(paths).toContain("/?view=products&guide=" + guide.id);
    expect(entries).toHaveLength(1 + lessons.length + 1 + taskGuides.length + 1 + rolePaths.length + 1 + productGuides.length + 1);
  });

  it("carries content review dates as last-modified values", () => {
    const entries = crawlEntries();
    expect(entries.find((entry) => entry.path === "/?lesson=anatomy")?.lastmod).toBe("2026-10-24");
    expect(entries.find((entry) => entry.path === "/?view=tasks&task=write-clearer")?.lastmod).toBe("2026-10-24");
    expect(entries.find((entry) => entry.path === "/?view=roles&role=developer")?.lastmod).toBe("2026-10-24");
    expect(entries.find((entry) => entry.path === "/?view=products&guide=claude")?.lastmod).toBe("2026-10-28");
    expect(entries.find((entry) => entry.path === "/")?.lastmod).toBeUndefined();
  });

  it("excludes search, personal workspace tools, and the duplicate guide alias", () => {
    const paths = crawlEntries().map((entry) => entry.path);
    expect(paths).not.toContain("/?view=guide");
    for (const view of ["search", "lab", "evaluation", "playground", "library", "workflows"]) {
      expect(paths.some((path) => path.includes("view=" + view))).toBe(false);
    }
  });
});
