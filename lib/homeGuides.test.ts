import { describe, expect, it } from "vitest";
import { HOME_GUIDES } from "./homeGuides";
import { ROUTES } from "./routes";
import { BLOG_POSTS } from "./blogPosts";

const live = new Set([
  ...Object.values(ROUTES).map((r) => r.path as string),
  ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
]);
const guides = HOME_GUIDES.flatMap((g) => g.guides);

describe("homepage guides (lib/homeGuides.ts)", () => {
  it("links only to live pages, each once", () => {
    for (const g of guides) expect(live.has(g.path), `${g.path} is not a live page`).toBe(true);
    expect(new Set(guides.map((g) => g.path)).size).toBe(guides.length);
  });

  it("keeps the three columns even", () => {
    expect(HOME_GUIDES.map((g) => g.guides.length)).toEqual([4, 4, 4]);
  });
});
