/**
 * Static SEO helper. All metadata is sourced from `lib/routes.ts` — no
 * backend, no CMS. The SEO admin was removed and we configure SEO at
 * build time.
 */

import type { Metadata } from "next";
import { ROUTES, SITE_URL, type RouteKey } from "@/lib/routes";

/**
 * Build a BreadcrumbList JSON-LD object for a page.
 *
 * Per Google's docs (https://developers.google.com/search/docs/appearance/structured-data/breadcrumb),
 * every item — including the current page (the last one) — should
 * carry a URL. Position numbering is 1-indexed.
 *
 * Usage:
 *
 *   const breadcrumbs = breadcrumbJsonLd([
 *     { name: "Home", path: "/" },
 *     { name: "Admission", path: "/admission" },
 *     { name: "JEECUP", path: "/jeecup" },
 *   ]);
 *
 *   // …
 *   <script type="application/ld+json"
 *     dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
 *
 * Breadcrumb rich results are eligible to surface in Google SERPs as
 * a navigable trail under the title — useful for deep pages where
 * the user's path through the site is non-obvious (e.g.
 * /jeecup-counselling sits under /jeecup which sits under /admission).
 */
export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const base = SITE_URL.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${base}${item.path}`,
    })),
  };
}

/**
 * hreflang for a route. Every page declares its own language; a page with
 * a twin (ROUTES[*].twin — the Hindi pages under /hi and their English
 * originals) also declares the twin, and both point x-default at the
 * English one. Built from the route pair, so the two sides cannot disagree.
 */
function languagesFor(slug: RouteKey): Record<string, string> {
  const r = ROUTES[slug];
  const twin = r.twin ? ROUTES[r.twin] : undefined;
  const en = r.lang === "hi-IN" ? twin : r;
  const hi = r.lang === "hi-IN" ? r : twin;
  if (!en || !hi) {
    // English page without a Hindi version — unchanged since May 2026:
    // en-IN + x-default only. Declaring hi-IN for an English URL would be
    // hreflang-lying (flagged by the audit as an E-E-A-T penalty risk).
    return { "en-IN": r.path, "x-default": r.path };
  }
  return { "en-IN": en.path, "hi-IN": hi.path, "x-default": en.path };
}

export async function metadataFor(slug: RouteKey): Promise<Metadata> {
  const r = ROUTES[slug];
  const canonical = `${SITE_URL.replace(/\/$/, "")}${r.path}`;
  const ogImage = {
    url: `${SITE_URL}/og-default.png`,
    width: 1200,
    height: 630,
    alt: r.title,
  };

  return {
    title: r.title,
    description: r.description,
    // Emits <meta name="keywords">. Google ignores this for ranking,
    // but Yandex / Baidu / some long-tail engines still parse it. We
    // populate it on /home, /admission, /jeecup (and only those) to
    // surface Hindi-script equivalents of high-volume English queries
    // without cluttering the visible SERP description.
    ...(r.keywords && r.keywords.length ? { keywords: r.keywords } : {}),
    alternates: {
      canonical: r.path,
      // Dec 2026: genuine server-rendered Hindi pages now exist under
      // /hi, so pages with a twin declare en-IN + hi-IN; every other page
      // keeps en-IN + x-default (see languagesFor above). x-default was
      // added May 2026 (Phase 2 audit response): the English page is the
      // fallback for any unmapped language.
      languages: languagesFor(slug),
    },
    // Routes flagged `noindex` (e.g. the /early-registration conversion LP)
    // render noindex,follow so they don't compete in organic search; a
    // noindexed URL also can't be chosen as the canonical for other pages.
    robots: { index: !r.noindex, follow: true },
    openGraph: {
      title: r.title,
      description: r.description,
      url: canonical,
      siteName: "BIPE",
      type: "website",
      locale: r.lang === "hi-IN" ? "hi_IN" : "en_IN",
      ...(r.twin ? { alternateLocale: [r.lang === "hi-IN" ? "en_IN" : "hi_IN"] } : {}),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: r.title,
      description: r.description,
      images: [ogImage.url],
    },
  };
}
