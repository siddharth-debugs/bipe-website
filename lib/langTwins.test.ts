import { describe, expect, it } from "vitest";
import { LANG_TWINS, hindiHrefFor, normalisePath, twinOf } from "./langTwins";
import { ROUTES, type RouteKey } from "./routes";
import { BLOG_POSTS } from "./blogPosts";
import { metadataFor } from "./seo";
import { ADDRESS_HI, OFFICE_HOURS_HI, branchShortHi, joinHi, toHindiDate, toHindiFee } from "./hindi";
import { DATA, PUBLIC_BRANCHES } from "./data";
import { OFFICE_HOURS } from "./content";
import { ADMISSIONS_LABEL_HI, ENQUIRE_LABEL_HI, INSTITUTE_CODE, JEECUP_EXAM_WINDOW, JEECUP_FEE, JEECUP_REG_CLOSES, JEECUP_REG_OPENED, OPEN_SESSION, SEASON_BAR_ACTION_HI, SEASON_BAR_HINDI, SEASON_BAR_STATUS_HI, SEASON_BAR_STATUS_SHORT_HI } from "./admissionSeason";

const routeKeys = Object.keys(ROUTES) as RouteKey[];

describe("English ↔ Hindi twins", () => {
  it("every ROUTES twin pair is in LANG_TWINS, both ways", () => {
    for (const key of routeKeys) {
      const r = ROUTES[key];
      if (!r.twin) continue;
      const t = ROUTES[r.twin];
      expect(t.twin, `${r.twin}.twin should point back at ${key}`).toBe(key);
      const [en, hi] = r.lang === "hi-IN" ? [t.path, r.path] : [r.path, t.path];
      expect(LANG_TWINS, `${en} ↔ ${hi} missing from lib/langTwins.ts`).toContainEqual({ en, hi });
    }
  });

  it("every Hindi route has a twin, and only Hindi routes live under /hi", () => {
    for (const key of routeKeys) {
      const r = ROUTES[key];
      const underHi = r.path === "/hi" || r.path.startsWith("/hi/");
      expect(underHi, `${key}: lang and path disagree`).toBe(r.lang === "hi-IN");
      if (r.lang === "hi-IN") expect(r.twin, `${key} has no English twin`).toBeDefined();
    }
  });

  it("every blog pair in LANG_TWINS matches the posts' hreflangAlternates, and none is missing", () => {
    const pairs = new Set<string>();
    for (const p of BLOG_POSTS) {
      const alts = Object.fromEntries((p.hreflangAlternates ?? []).map((a) => [a.hreflang, a.slug]));
      if (alts["en-IN"] && alts["hi-IN"]) pairs.add(`/blog/${alts["en-IN"]}|/blog/${alts["hi-IN"]}`);
    }
    const listed = new Set(LANG_TWINS.filter((t) => t.en.startsWith("/blog/")).map((t) => `${t.en}|${t.hi}`));
    expect([...listed].sort()).toEqual([...pairs].sort());
  });

  it("every site-page twin in LANG_TWINS is a real route pair", () => {
    for (const t of LANG_TWINS.filter((x) => !x.en.startsWith("/blog/"))) {
      const en = routeKeys.find((k) => ROUTES[k].path === t.en);
      const hi = routeKeys.find((k) => ROUTES[k].path === t.hi);
      expect(en && hi && ROUTES[en].twin === hi, `${t.en} ↔ ${t.hi} is not a ROUTES twin pair`).toBe(true);
    }
  });

  it("twinOf and hindiHrefFor resolve both directions and ignore trailing slashes and queries", () => {
    expect(twinOf("/")).toEqual({ lang: "hi", href: "/hi" });
    expect(twinOf("/hi/")).toEqual({ lang: "en", href: "/" });
    expect(twinOf("/fees?x=1")).toEqual({ lang: "hi", href: "/hi/fees" });
    expect(twinOf("/about")).toBeNull();
    expect(hindiHrefFor("/contact")).toBe("/hi/contact");
    expect(hindiHrefFor("/about")).toBe("/about");
  });

  it('treats "/index" as the home page (Vercel\'s background regeneration of "/")', () => {
    // React #418 on the live home page, 3 Dec 2026: the regenerated HTML
    // was rendered with usePathname() === "/index".
    expect(normalisePath("/index")).toBe("/");
    expect(normalisePath("")).toBe("/");
    expect(normalisePath("/fees/")).toBe("/fees");
    expect(twinOf("/index")).toEqual({ lang: "hi", href: "/hi" });
  });
});

describe("Hindi route metadata", () => {
  const hiKeys = routeKeys.filter((k) => ROUTES[k].lang === "hi-IN");

  it("there are eight Hindi pages", () => {
    expect(hiKeys.sort()).toEqual(["hiAdmission", "hiApply", "hiContact", "hiCourses", "hiFees", "hiHome", "hiNotices", "hiVaranasiColleges"]);
  });

  it("titles fit in 60 characters and descriptions in 160", () => {
    for (const k of hiKeys) {
      const r = ROUTES[k];
      expect([...r.title].length, `${k} title: ${r.title}`).toBeLessThanOrEqual(60);
      expect([...r.description].length, `${k} description: ${r.description}`).toBeLessThanOrEqual(160);
      expect([...r.description].length, `${k} description too short`).toBeGreaterThanOrEqual(100);
    }
  });

  it("emits en-IN + hi-IN hreflang on both sides of a pair, x-default on the English page", async () => {
    const hi = await metadataFor("hiFees");
    const en = await metadataFor("fees");
    const want = { "en-IN": "/fees", "hi-IN": "/hi/fees", "x-default": "/fees" };
    expect(hi.alternates?.languages).toEqual(want);
    expect(en.alternates?.languages).toEqual(want);
    expect(hi.alternates?.canonical).toBe("/hi/fees");
    expect((hi.openGraph as { locale?: string }).locale).toBe("hi_IN");
  });

  it("English pages without a Hindi twin keep en-IN + x-default only", async () => {
    const m = await metadataFor("about");
    expect(m.alternates?.languages).toEqual({ "en-IN": "/about", "x-default": "/about" });
  });
});

describe("Hindi helpers stay in step with their English sources", () => {
  it("dates translate fully", () => {
    expect(toHindiDate("20 April 2027")).toBe("20 अप्रैल 2027");
    expect(toHindiDate("7–15 May 2027")).toBe("7–15 मई 2027");
    for (const d of [JEECUP_REG_CLOSES, JEECUP_REG_OPENED, JEECUP_EXAM_WINDOW]) {
      expect(() => toHindiDate(d)).not.toThrow();
    }
    expect(toHindiFee(JEECUP_FEE)).toMatch(/के लिए/);
  });

  it("the Hindi address carries the same PIN code as lib/data.ts", () => {
    const pin = DATA.contact.address.match(/\b\d{6}\b/)?.[0];
    expect(pin).toBeDefined();
    expect(ADDRESS_HI).toContain(pin!);
  });

  it("the Hindi office hours match OFFICE_HOURS", () => {
    expect(OFFICE_HOURS).toBe("Mon–Sat · 9:00 AM – 5:00 PM");
    expect(OFFICE_HOURS_HI).toContain("सुबह 9");
    expect(OFFICE_HOURS_HI).toContain("शाम 5");
  });

  it("every public branch has a short Hindi name", () => {
    for (const b of PUBLIC_BRANCHES) {
      const s = branchShortHi(b.hi);
      expect(s.length).toBeGreaterThan(2);
      expect(s).not.toMatch(/इंजीनियरिंग$/);
    }
    expect(joinHi(["क", "ख", "ग"])).toBe("क, ख और ग");
  });
});

describe("Hindi site chrome wording (season bar, phone CTA bar)", () => {
  const lines = { SEASON_BAR_STATUS_HI, SEASON_BAR_STATUS_SHORT_HI, SEASON_BAR_ACTION_HI, SEASON_BAR_HINDI, ADMISSIONS_LABEL_HI, ENQUIRE_LABEL_HI };

  it("has no English month names left in it", () => {
    for (const [name, text] of Object.entries(lines)) {
      expect(text, name).not.toMatch(/January|February|March|April|May|June|July|August|September|October|November|December/);
    }
  });

  it("names the open session, and the action line carries the institute code", () => {
    expect(ADMISSIONS_LABEL_HI).toContain(OPEN_SESSION);
    expect(ENQUIRE_LABEL_HI).toContain(OPEN_SESSION);
    expect(SEASON_BAR_ACTION_HI).toContain(INSTITUTE_CODE);
  });
});
