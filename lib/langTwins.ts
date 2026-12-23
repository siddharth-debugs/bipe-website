/**
 * English ↔ Hindi twins: the same page in the other language.
 *
 * Client-safe on purpose (no imports): the nav reads it to decide where
 * the EN/हिं switch points and whether to show it at all. The server side
 * — hreflang in lib/seo.ts, the sitemap — reads the same pairs from
 * lib/routes.ts (`twin`) and lib/blogPosts.ts (`hreflangAlternates`).
 * lib/langTwins.test.ts fails the build if this list and those two
 * sources disagree, so a new Hindi page cannot be wired up halfway.
 *
 * Paths, not URLs, with no trailing slash ("/" is the home page).
 */
export const LANG_TWINS: ReadonlyArray<{ en: string; hi: string }> = [
  // Hindi site pages (app/(hi)/hi/*), Dec 2026.
  { en: "/", hi: "/hi" },
  { en: "/admission", hi: "/hi/admission" },
  { en: "/fees", hi: "/hi/fees" },
  { en: "/courses", hi: "/hi/courses" },
  { en: "/contact", hi: "/hi/contact" },
  { en: "/apply", hi: "/hi/apply" },
  { en: "/notices", hi: "/hi/notices" },
  { en: "/polytechnic-colleges-in-varanasi", hi: "/hi/polytechnic-college-varanasi" },
  // Blog posts that exist in both languages.
  { en: "/blog/how-to-fill-jeecup-2026-application-form-step-by-step", hi: "/blog/jeecup-form-kaise-bharein-2026-step-by-step" },
  { en: "/blog/diploma-to-btech-lateral-entry-up-aktu", hi: "/blog/diploma-ke-baad-btech-aktu-lateral-entry-2026" },
  { en: "/blog/polytechnic-salary-in-india-2026", hi: "/blog/polytechnic-salary-2026-hindi" },
];

/**
 * Path without query, hash or trailing slash; "/" for the home page.
 *
 * "/index" is the home page too. When Vercel regenerates "/" in the
 * background (every page is ISR — the CMS fetch revalidates every 300 s),
 * usePathname() in that server render returns "/index", while the browser
 * then hydrates with "/". The nav's server HTML had no EN/हिं switch and
 * no active Home item, and the browser's did: React error #418 on the
 * live home page after the 3 Dec 2026 deploy, which threw away the
 * server HTML. Anything that keys on the path must go through this.
 */
export function normalisePath(pathname: string): string {
  const p = pathname.split(/[?#]/)[0].replace(/\/+$/, "");
  return p === "" || p === "/index" ? "/" : p;
}
const normalise = normalisePath;

/** The same page in the other language, or null when there is none. */
export function twinOf(pathname: string): { lang: "en" | "hi"; href: string } | null {
  const p = normalise(pathname);
  for (const t of LANG_TWINS) {
    if (t.en === p) return { lang: "hi", href: t.hi };
    if (t.hi === p) return { lang: "en", href: t.en };
  }
  return null;
}

/**
 * Where a nav link should go when the visitor is reading in Hindi: the
 * Hindi twin of the destination if one exists, else the English page.
 */
export function hindiHrefFor(path: string): string {
  const p = normalise(path);
  return LANG_TWINS.find((t) => t.en === p)?.hi ?? path;
}
