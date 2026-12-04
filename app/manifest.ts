import type { MetadataRoute } from "next";

/**
 * Web App Manifest — PWA discoverability + "Add to Home Screen" support
 * on mobile. Next.js 14+ serves this from /manifest.webmanifest
 * automatically when this file exports the default function.
 *
 * Why this exists:
 *
 *   BITE comparison audit (May 2026) flagged that BITE has a
 *   manifest.webmanifest + apple-icon.png + icon.png, and BIPE has
 *   only a single bipe-logo.svg. The PWA-readiness gap shows up in
 *   Lighthouse PWA scores, in "Add to home screen" mobile prompts,
 *   and in some institutional-trust signals (browsers and OS-level
 *   integrations treat manifested sites as more credible).
 *
 * Icons: square PNGs of the shield logo in public/, made by
 * scripts/make-icons.mjs (Dec 2026; they replaced the generated navy
 * "B" lettermark of app/icon.tsx and app/apple-icon.tsx).
 *
 * Next.js's MetadataRoute.Manifest type-checks the shape against
 * the W3C Manifest spec. theme_color matches the existing viewport
 * themeColor (#283e7a — the brand navy).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BIPE Varanasi — Banaras Institute of Polytechnic & Engineering",
    short_name: "BIPE",
    description:
      "AICTE-approved polytechnic college in Varanasi. BTEUP-affiliated diploma engineering across 4 branches — Civil, Electrical, Mechanical (Production) and Computer Science. JEECUP code 4455. AFRC ₹30,150/year.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#283e7a",
    lang: "en-IN",
    categories: ["education", "institute"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
