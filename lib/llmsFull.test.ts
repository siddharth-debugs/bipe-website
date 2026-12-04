import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { absoluteUrl, buildLlmsFull, htmlToMarkdown } from "./llmsFull";
import { buildLlmsTxt, LLMS_FULL_PATH } from "./llmsTxt";
import { SITE_URL, ROUTES } from "./routes";
import { BLOG_POSTS } from "./blogPosts";
import { JEECUP_RESOURCES } from "./jeecup-resources";
import { BTEUP_RESOURCES } from "./bteup-resources";
import { CATCHMENTS, catchmentHref } from "./catchments";
import { HI_PAGES } from "./hindiPages";
import { PUBLIC_BRANCHES } from "./data";

describe("htmlToMarkdown", () => {
  it("turns site links into absolute Markdown links", () => {
    expect(htmlToMarkdown('See <a href="/fees">the fee page</a>.')).toBe(`See [the fee page](${SITE_URL}/fees).`);
    expect(htmlToMarkdown('<a href="https://jeecup.admissions.nic.in" target="_blank">portal</a>')).toBe(
      "[portal](https://jeecup.admissions.nic.in)",
    );
  });

  it("keeps the text of in-page anchors without a link", () => {
    expect(htmlToMarkdown('jump to <a href="#faq">the FAQ</a>')).toBe("jump to the FAQ");
  });

  it("maps emphasis, decodes entities and keeps words apart", () => {
    expect(htmlToMarkdown("Fee<strong> ₹30,150</strong> &amp; <em>AFRC</em>-approved")).toBe(
      "Fee **₹30,150** & *AFRC*-approved",
    );
    expect(htmlToMarkdown('<strong><a href="/apply">Apply</a></strong>')).toBe(`**[Apply](${SITE_URL}/apply)**`);
  });

  it("leaves full URLs, mailto: and tel: alone", () => {
    expect(absoluteUrl("mailto:info@bipe.ac.in")).toBe("mailto:info@bipe.ac.in");
    expect(absoluteUrl("tel:+919415202879")).toBe("tel:+919415202879");
    expect(absoluteUrl("courses")).toBe(`${SITE_URL}/courses`);
  });
});

describe("/llms-full.txt", () => {
  let full = "";
  let index = "";

  beforeAll(async () => {
    // No CMS in tests: every getter falls back to the audited seed.
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline in tests"))));
    [full, index] = await Promise.all([buildLlmsFull(), buildLlmsTxt()]);
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it("opens with /llms.txt word for word, and /llms.txt points here", () => {
    expect(full.startsWith(index.trimEnd())).toBe(true);
    expect(index).toContain(`${SITE_URL}${LLMS_FULL_PATH}`);
  });

  it("reproduces every data-built page, each with its URL", () => {
    const sources = new Set([...full.matchAll(/^Source: (\S+)$/gm)].map((m) => m[1]));
    const expected = [
      `${SITE_URL}/faq`,
      ...PUBLIC_BRANCHES.map((b) => `${SITE_URL}/courses/${b.slug}`),
      ...JEECUP_RESOURCES.map((r) => `${SITE_URL}/${r.slug}`),
      ...BTEUP_RESOURCES.map((r) => `${SITE_URL}/${r.slug}`),
      ...CATCHMENTS.map((c) => `${SITE_URL}${catchmentHref(c)}`),
      ...Object.values(HI_PAGES).map((p) => `${SITE_URL}${ROUTES[p.key].path}`),
      ...BLOG_POSTS.map((p) => `${SITE_URL}/blog/${p.slug}`),
    ];
    for (const url of expected) expect(sources, url).toContain(url);
    expect(sources.size).toBe(new Set(expected).size);
  });

  it("carries the blog posts' text and the Hindi pages in Devanagari", () => {
    for (const post of BLOG_POSTS) expect(full).toContain(`## Blog: ${post.title.replace(/\s+/g, " ").trim()}`);
    expect(full).toMatch(/## Hindi page: .*[ऀ-ॿ]/);
  });

  it("leaves no HTML behind and no relative links", () => {
    expect(full).not.toMatch(/<\/?(a|strong|em|b|i|p|br|li|ul|ol|span|div)\b[^>]*>/i);
    for (const m of full.matchAll(/\]\(([^)\s]+)\)/g)) {
      expect(m[1], `link target "${m[1]}"`).toMatch(/^(https?:|mailto:|tel:)/);
    }
  });

  it("never presents the closed Dairy branch or links the old domain", () => {
    expect(full).not.toMatch(/Dairy Engineering|डेयरी इंजीनियरिंग/i);
    expect(full).not.toMatch(/https?:\/\/(www\.)?bipevns\.org/i);
  });
});
