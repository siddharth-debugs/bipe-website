"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useAfterLoadIdle } from "./afterLoadIdle";

/**
 * next/link, except its viewport prefetch waits until the page has loaded
 * (afterLoadIdle(): window `load` + idle, or the visitor's first tap /
 * scroll / key, 5 s cap). Rendering, href, click handling and navigation
 * are untouched — only the background prefetch is postponed. Once ready,
 * the link behaves exactly like a default next/link: visible links are
 * prefetched, hover/touch intent prefetches the rest.
 *
 * Why (Dec 2026 mobile Lighthouse): next/link prefetches every link in or
 * near the viewport the moment hydration finishes. On a phone that meant
 * ~11 routes' RSC payloads plus their JavaScript (the /apply and /visit
 * form bundles with zod and Radix alone are ~100 KB) — ~250 KB fetched
 * while the homepage hero photo, the LCP element, was still arriving. The
 * closed mobile drawer and the desktop mega-menus count as "near the
 * viewport" too, so their links were prefetched on every page view.
 *
 * Used for the links that are on screen at load on every page: the Nav
 * (incl. drawer + mega-menus), BrandMark, AdmissionSeasonBar,
 * TrustBadgeStrip, StickyCTA and the homepage hero CTAs. Links further
 * down a page only become visible after load anyway, so plain next/link
 * is fine there.
 */
export function PrefetchAfterLoadLink({ prefetch, ...props }: ComponentProps<typeof Link>) {
  const ready = useAfterLoadIdle();
  return <Link {...props} prefetch={ready ? prefetch : false} />;
}
