import { describe, it, expect } from "vitest";
import { getPostBySlug, type BlogPost, type BlogSection } from "./blogPosts";
import { BLOG_FAQS, BODY_FAQ_SLUGS, faqsFromBody, getPostFaq, htmlToText } from "./blogFaqs";

/**
 * Blog FAQ text is published twice — as the visible FAQ block and as the
 * FAQPage JSON-LD that AI answers and Bing/Copilot quote word for word. Two
 * ways it can go wrong without breaking the build:
 *
 *   - an FAQ silently disappears: a post's own FAQ block is reworded so it no
 *     longer parses, and its JSON-LD quietly stops being emitted;
 *   - an FAQ repeats a claim the site has retired, and AI answers keep
 *     quoting it long after the page copy was fixed.
 */
const FAQ_SLUGS = [...Object.keys(BLOG_FAQS), ...BODY_FAQ_SLUGS];

function post(slug: string): BlogPost {
  const p = getPostBySlug(slug);
  if (!p) throw new Error(`lib/blogFaqs.ts names "${slug}", which is not in lib/blogPosts.ts`);
  return p;
}

describe("blog FAQs", () => {
  it("only names posts that exist", () => {
    for (const slug of FAQ_SLUGS) expect(getPostBySlug(slug), slug).toBeDefined();
  });

  it("gives every listed post 4–6 questions", () => {
    for (const slug of FAQ_SLUGS) {
      const count = getPostFaq(post(slug))?.items.length ?? 0;
      expect(count, slug).toBeGreaterThanOrEqual(4);
      expect(count, slug).toBeLessThanOrEqual(6);
    }
  });

  it("never adds a second FAQ block to a post whose body already has one", () => {
    for (const slug of Object.keys(BLOG_FAQS)) {
      expect(faqsFromBody(post(slug).sections), slug).toEqual([]);
    }
  });

  it("keeps written FAQs as plain text, since they are rendered as text", () => {
    for (const [slug, items] of Object.entries(BLOG_FAQS)) {
      for (const f of items) expect(`${f.q} ${f.a}`, slug).not.toMatch(/<[a-z/!]|&[a-z#0-9]+;/i);
    }
  });

  it("does not repeat retired or unlabelled claims", () => {
    for (const slug of FAQ_SLUGS) {
      for (const f of getPostFaq(post(slug))?.items ?? []) {
        const text = `${f.q} ${f.a}`;
        // No UPCET/UPSEE lateral exam since 2022-23; Dairy Engineering is
        // closed; other-state candidates are "open/general category".
        expect(text, slug).not.toMatch(/UPCET|UPSEE|dairy engineering|all-india category/i);
        // The AFRC fee is the 2026-27 figure and is always labelled as such.
        if (text.includes("30,150")) expect(text, slug).toContain("2026-27");
      }
    }
  });
});

describe("faqsFromBody", () => {
  it("reads h3 + p pairs after the FAQ heading and stops at the first break", () => {
    const sections: BlogSection[] = [
      { type: "p", html: "Intro." },
      { type: "h2", text: "Frequently asked questions" },
      { type: "h3", text: "First?" },
      { type: "p", html: "<strong>Yes</strong> &amp; <a href=\"/x\">more</a> &mdash; see&nbsp;above." },
      { type: "h3", text: "Second?" },
      { type: "p", html: "No." },
      { type: "p", html: "<em>Last updated.</em>" },
    ];
    expect(faqsFromBody(sections)).toEqual([
      { q: "First?", a: "Yes & more — see above." },
      { q: "Second?", a: "No." },
    ]);
  });

  it("recognises the Hindi heading", () => {
    const sections: BlogSection[] = [
      { type: "h2", text: "अक्सर पूछे जाने वाले सवाल (FAQ)" },
      { type: "h3", text: "क्या?" },
      { type: "p", html: "हाँ।" },
    ];
    expect(faqsFromBody(sections)).toEqual([{ q: "क्या?", a: "हाँ।" }]);
  });

  it("returns nothing for a post without an FAQ block", () => {
    expect(faqsFromBody([{ type: "h2", text: "Next steps" }, { type: "p", html: "x" }])).toEqual([]);
  });
});

describe("htmlToText", () => {
  it("drops tags, decodes entities and keeps words apart across line breaks", () => {
    expect(htmlToText("a<br/>b &lt;25 &#8377;100 &rsquo;")).toBe("a b <25 ₹100 ’");
  });
});
