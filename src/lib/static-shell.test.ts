import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { lessons } from "../data/lessons";
import { buildPageMeta, SITE_NAME, SITE_TITLE } from "./page-meta";
import { parseRoute } from "./route";

const shell = readFileSync(fileURLToPath(new URL("../../index.html", import.meta.url)), "utf8");

function headMeta(attribute: "name" | "property", key: string): string | null {
  const pattern = new RegExp('<meta[^>]*\\s' + attribute + '="' + key + '"[^>]*\\scontent="([^"]*)"');
  return pattern.exec(shell)?.[1] ?? null;
}

describe("static HTML shell", () => {
  it("publishes the same overview title and description as the runtime route metadata", () => {
    const overview = buildPageMeta({ origin: "http://localhost:4173", route: parseRoute("") });
    expect(/<title>([^<]*)<\/title>/.exec(shell)?.[1]).toBe(SITE_TITLE);
    expect(overview.title).toBe(SITE_TITLE);
    expect(headMeta("name", "description")).toBe(overview.description);
    expect(headMeta("property", "og:title")).toBe(overview.title);
    expect(headMeta("property", "og:description")).toBe(overview.description);
  });

  it("publishes the overview crawl directive and Open Graph identity", () => {
    expect(headMeta("name", "robots")).toBe("index,follow");
    expect(headMeta("property", "og:type")).toBe("website");
    expect(headMeta("property", "og:site_name")).toBe(SITE_NAME);
  });

  it("ships an empty app root because detail content renders in the browser", () => {
    expect(shell).toContain('<div id="root"></div>');
    expect(shell).not.toContain(lessons[0].title);
  });
});
