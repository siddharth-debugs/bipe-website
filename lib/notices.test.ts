import { describe, expect, it } from "vitest";
import { NOTICES, formatNoticeDate, splitNotices, todayIST, type Notice } from "./notices";
import { ROUTES } from "./routes";
import { BLOG_POSTS } from "./blogPosts";
import { toHindiDate } from "./hindi";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DEVANAGARI = /[\u0900-\u097F]/;

function allText(n: Notice): string {
  return [n.title, n.titleHi, ...n.body, ...n.bodyHi, n.officialLabel, n.officialLabelHi, n.guide?.label ?? "", n.guide?.labelHi ?? ""].join(" ");
}

/** Numbers of two or more digits: years, fees, codes, day-of-month 10–31. */
function numbers(text: string): string[] {
  return [...new Set(text.replace(/,/g, "").match(/\d{2,}/g) ?? [])].sort();
}

const sitePaths = new Set(Object.values(ROUTES).map((r) => r.path));
const blogPaths = new Set(BLOG_POSTS.map((p) => `/blog/${p.slug}`));
const isLivePath = (p: string) => sitePaths.has(p) || blogPaths.has(p);

describe("notices data (lib/notices.ts)", () => {
  it("ids are unique and start with the issue date", () => {
    const ids = NOTICES.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const n of NOTICES) {
      expect(n.id, n.id).toMatch(/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/);
      expect(n.id.startsWith(n.issuedISO), `${n.id} should start with ${n.issuedISO}`).toBe(true);
    }
  });

  it("dates are real and in order: issued ≤ published, issued ≤ expires", () => {
    for (const n of NOTICES) {
      for (const d of [n.issuedISO, n.publishedISO, n.expiresISO].filter(Boolean) as string[]) {
        expect(d, n.id).toMatch(ISO);
        expect(formatNoticeDate(d), `${n.id}: ${d}`).not.toMatch(/Invalid/);
      }
      expect(n.publishedISO >= n.issuedISO, `${n.id}: published before issued`).toBe(true);
      if (n.expiresISO) expect(n.expiresISO >= n.issuedISO, `${n.id}: expires before issued`).toBe(true);
    }
  });

  it("every notice is complete in English and Hindi, with the same numbers", () => {
    for (const n of NOTICES) {
      expect(n.title.trim() && n.titleHi.trim() && n.officialLabel.trim() && n.officialLabelHi.trim(), n.id).toBeTruthy();
      expect(n.body.length, `${n.id}: no English body`).toBeGreaterThan(0);
      expect(n.bodyHi.length, `${n.id}: Hindi and English paragraph counts differ`).toBe(n.body.length);
      expect(DEVANAGARI.test(n.titleHi + n.bodyHi.join(" ")), `${n.id}: Hindi text has no Devanagari`).toBe(true);
      const en = numbers([n.title, ...n.body].join(" "));
      const hi = numbers([n.titleHi, ...n.bodyHi].join(" "));
      expect(hi, `${n.id}: dates, fees or codes differ between English and Hindi`).toEqual(en);
      for (const p of [...n.body, ...n.bodyHi]) expect(p, `${n.id}: body is plain text, no HTML`).not.toMatch(/<[a-z/]/i);
    }
  });

  it("links point at official https pages, never BTEUP's out-of-date college search", () => {
    for (const n of NOTICES) {
      expect(n.officialUrl, n.id).toMatch(/^https:\/\//);
      if (/bteup/i.test(n.officialUrl)) expect(n.officialUrl, `${n.id}: BTEUP college/seat search is out of date`).not.toMatch(/institute|college|seat/i);
    }
  });

  it("guide links go to live BIPE pages", () => {
    for (const n of NOTICES) {
      if (!n.guide) continue;
      expect(isLivePath(n.guide.path), `${n.id}: ${n.guide.path} is not a live page`).toBe(true);
      if (n.guide.pathHi) expect(isLivePath(n.guide.pathHi), `${n.id}: ${n.guide.pathHi} is not a live page`).toBe(true);
    }
  });

  it("never mentions Dairy Engineering", () => {
    for (const n of NOTICES) expect(allText(n), n.id).not.toMatch(/dairy|डेयरी/i);
  });

  it("every notice date has a Hindi form", () => {
    for (const n of NOTICES) {
      for (const d of [n.issuedISO, n.expiresISO].filter(Boolean) as string[]) {
        expect(() => toHindiDate(formatNoticeDate(d)), `${n.id}: ${d}`).not.toThrow();
      }
    }
  });
});

describe("splitNotices / dates", () => {
  const make = (id: string, issuedISO: string, extra: Partial<Notice> = {}): Notice => ({
    id, category: "circular", source: "JEECUP", issuedISO, publishedISO: issuedISO,
    title: id, titleHi: id, body: ["x"], bodyHi: ["x"], officialUrl: "https://example.org/", officialLabel: "x", officialLabelHi: "x",
    ...extra,
  });

  it("moves expired notices to past and puts pinned first", () => {
    const list = [
      make("2026-12-10-a", "2026-12-10"),
      make("2026-12-01-b", "2026-12-01", { pinned: true }),
      make("2026-11-01-c", "2026-11-01", { expiresISO: "2026-11-30" }),
      make("2026-12-05-d", "2026-12-05", { expiresISO: "2026-12-22" }),
    ];
    const { current, past } = splitNotices("2026-12-22", list);
    expect(current.map((n) => n.id)).toEqual(["2026-12-01-b", "2026-12-10-a", "2026-12-05-d"]);
    expect(past.map((n) => n.id)).toEqual(["2026-11-01-c"]);
  });

  it("formats dates the way the pages show them", () => {
    expect(formatNoticeDate("2026-12-01")).toBe("1 December 2026");
    expect(toHindiDate(formatNoticeDate("2027-04-20"))).toBe("20 अप्रैल 2027");
    expect(todayIST(new Date("2026-12-21T19:00:00Z"))).toBe("2026-12-22");
  });
});
