import { describe, expect, it } from "vitest";
import { canonicalPath, canonicalUrl, normalizeOrigin } from "./page-meta";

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
