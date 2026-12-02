import { describe, it, expect } from "vitest";
import { closestBlogSlug, slugTokens } from "./blogSlugMatch";
import { BLOG_POSTS } from "./blogPosts";

/**
 * The garbled addresses below are real: Search Console's AI-features report
 * (Sep–Nov 2026) showed Google's AI answers citing them, and each one was a
 * 404 before the blog page started redirecting through closestBlogSlug.
 */
const SLUGS = BLOG_POSTS.map((p) => p.slug);
const match = (raw: string) => closestBlogSlug(raw, SLUGS);

const KYA_HAI = "polytechnic-kya-hai-aur-kaise-kare";
const GOVT_JOBS = "government-jobs-after-polytechnic-diploma-2026";

describe("closestBlogSlug", () => {
  it("maps every real slug to itself, in any case", () => {
    for (const slug of SLUGS) {
      expect(match(slug)).toBe(slug);
      expect(match(slug.toUpperCase())).toBe(slug);
    }
  });

  it.each([
    "polytechnic-kya-hai-oxid-kaise-kare",
    "polytechnic-kya-hai-vor-kaise-kare",
    "polytechnic-kya-hai-kur-kaise-kare",
    "polytechnic-kya-hai-oure-kaise-kare",
    "polytechnic-kaise-kare",
    "Polytechnic-Kya-Hai-aur-Kaise-Kare",
    "polytechnic-kya-hai-%E0%A4%94%E0%A4%B0-kaise-kare", // और
    "polytechnic-kya-hai-और-kaise-kare", // same, already decoded
    "polytechnic-kya-hai-%E0%B4%95%E0%B4%BE%E0%B4%B0%E0%B5%86", // Malayalam tail
    "polytechnic-kya-hai--kaise-kare",
    "polytechnic-ka-hai-aur-kaise-kare",
    "polytech-kya-hai-aur-kaise-kare",
    "polytechic-kya-hai-vor-kaise-kare",
    "polytechnic-ka-matlab-kya-hota-hai-aur-kaise-kare",
    "polytechnic-kya-hai-aur-kare",
    "polytechnic-kya-hai-poori-hindi-guide",
  ])("sends the Hindi explainer variant %s to the real post", (raw) => {
    expect(match(raw)).toBe(KYA_HAI);
  });

  it.each([
    "government-journals-after-polytechnic-diploma-2026",
    "government-jobs-after-diploma-polytechnic-2026",
    "government-jobs-after-diploma-2026",
    "government-jobs-after-polytechnic-diploma",
    "government-jobs-after-polytechnic-diploma-2026-exam-pipeline-for-up-bihar",
  ])("sends the government-jobs variant %s to the real post", (raw) => {
    expect(match(raw)).toBe(GOVT_JOBS);
  });

  it("fixes misspelled syllabus, salary, JE and comparison slugs", () => {
    expect(match("polytech-syllabus-2026")).toBe("polytechnic-syllabus-2026");
    expect(match("polytechic-syllabus-2026-full-subject-list-all-branches")).toBe(
      "polytechnic-syllabus-2026",
    );
    expect(match("polytechic-salary-2026-hindi")).toBe("polytechnic-salary-2026-hindi");
    expect(match("junior-engineer-eligibility-after-a-diploma")).toBe(
      "junior-engineer-eligibility-after-diploma",
    );
    expect(match("polytechnic-polytechnic-vs-iti")).toBe("polytechnic-vs-iti");
    expect(match("Diploma-Kya-Hota-Hai")).toBe("diploma-kya-hota-hai");
  });

  it.each([
    "electrical-engineering-diploma-2026",
    "growth-and-salary-structure-of-rrb-je-in-indian-railways",
    "polytechnic-v-btech",
    "polytechnic-what-is-polytechnic-and-how-to-do-it-full-hindi-guide",
    "polytechnic-kitne-sal-ka-hota-hai",
    "wp-login",
    "best-pizza-in-varanasi",
    "",
    "---",
    "%E0%A4", // malformed escape
    "x".repeat(5000),
  ])("leaves %s as a 404 rather than guessing", (raw) => {
    expect(match(raw)).toBeNull();
  });

  it("never prefers 2025 over 2026 as a 'typo'", () => {
    expect(slugTokens("cutoffs-2024-2025")).toEqual(["cutoffs", "2024", "2025"]);
    expect(match("jeecup-rank-vs-bipe-4455-cutoffs-2024-2025")).toBe(
      "jeecup-rank-vs-bipe-4455-cutoffs-2024-2025",
    );
  });
});
