// next/link with its viewport prefetch held until the page has loaded —
// see PrefetchAfterLoadLink.tsx (Dec 2026, homepage LCP).
import { PrefetchAfterLoadLink as Link } from "./PrefetchAfterLoadLink";
import { PLACEMENT_STATS, formatPlacements } from "@/lib/placement-stats";
import { hindiHrefFor } from "@/lib/langTwins";
import type { Lang } from "@/lib/lang";

/**
 * Site-wide trust-badge strip · 6 institutional credentials.
 *
 * Rendered between <Nav> and <main> via ConditionalChrome (not on
 * /admin). Inspired by BITE's site-wide top-band trust strip; BIPE's
 * version surfaces the institutional credentials a polytechnic
 * applicant actually verifies before applying:
 *
 *   - AICTE Approved             linked to /about/affiliations
 *   - BTEUP 4455                 linked to /about/affiliations
 *   - AISHE Registered           linked to /about/affiliations
 *   - AFRC Compliant             linked to /fees
 *   - Since 2010 · 16 years      linked to /about
 *   - 1,363 Placements          linked to /placements
 *
 * Visual design — May 2026 upgrade (Direction A · verified badges):
 *   - Each credential renders as a bordered card with a verified
 *     tick mark (accent-gold filled circle with white check)
 *   - Two-line content: mono uppercase label (12.5px, brand) +
 *     hairline divider + mono detail (11px, ink-2)
 *   - Card hover lifts (translateY) with brand-tinted border + shadow
 *   - Paper-2 → gradient background so the strip announces itself
 *     as the "credentials zone" without competing with the hero
 *   - Strip height ~64px (was ~36px)
 *
 * Each clicks through to the source-of-truth page so the visitor
 * can audit the underlying evidence. That's the BIPE trust model.
 */

const VerifiedTick = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    aria-hidden="true"
    style={{ flexShrink: 0, display: "block" }}
  >
    <circle cx="7" cy="7" r="7" fill="var(--accent, #c8a951)" />
    <path
      d="M3.8 7L6 9.2L10.2 4.5"
      stroke="#fff"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface Badge {
  label: string;
  /** Short Hindi label (Dec 2026, Hindi parity — the audience is largely Hindi-medium). */
  hi: string;
  detail: string;
  /** The detail line on pages served in Hindi (/hi/*, Hindi blog posts). Keep in step with `detail`. */
  hiDetail: string;
  href: string;
}

const _placed = formatPlacements(PLACEMENT_STATS.totalPlacements);

const BADGES: Badge[] = [
  { label: "AICTE Approved", hi: "AICTE मान्यता", detail: "Permanent ID 1-488233171", hiDetail: "स्थायी ID 1-488233171", href: "/about/affiliations" },
  { label: "BTEUP Affiliated", hi: "BTEUP से संबद्ध", detail: "JEECUP code 4455", hiDetail: "JEECUP कोड 4455", href: "/about/affiliations" },
  { label: "AISHE Registered", hi: "AISHE पंजीकृत", detail: "Ministry of Education", hiDetail: "शिक्षा मंत्रालय", href: "/about/affiliations" },
  // The fee carries its session, like everywhere else on the site.
  { label: "AFRC Compliant", hi: "AFRC स्वीकृत फ़ीस", detail: "₹30,150/year · 2026-27", hiDetail: "₹30,150 प्रति वर्ष · 2026-27", href: "/fees" },
  { label: "Since 2010", hi: "2010 से", detail: "16 years on record", hiDetail: "16 साल का रिकॉर्ड", href: "/about" },
  { label: `${_placed} Placements`, hi: `${_placed} प्लेसमेंट`, detail: "2,200+ alumni network", hiDetail: "2,200+ पूर्व छात्र", href: "/placements" },
];

/**
 * `placement` (Dec 2026, audit "mobile-first hierarchy"): on the homepage
 * the strip sat between the nav and the hero, pushing the headline and its
 * button down the first phone screen. There ConditionalChrome renders the
 * top strip as "top-home" (hidden at ≤ 640 px) and app/(site)/page.tsx
 * renders a second copy right after the hero as "after-hero" (shown only
 * at ≤ 640 px). Every other page keeps the single top strip.
 */
export function TrustBadgeStrip({
  placement = "top",
  lang = "en",
}: {
  placement?: "top" | "top-home" | "after-hero";
  /** The page's language (ConditionalChrome passes it). In Hindi the badges
   *  read in Hindi only, and the fee badge leads to /hi/fees. */
  lang?: Lang;
} = {}) {
  const hi = lang === "hi";
  const variant =
    placement === "top-home" ? " trust-strip--top-home" : placement === "after-hero" ? " trust-strip--after-hero" : "";
  return (
    <div
      className={`trust-strip${variant}`}
      role="region"
      aria-label={hi ? "BIPE की संस्थागत मान्यताएँ" : "BIPE institutional credentials"}
    >
      <div className="trust-strip-inner">
        {BADGES.map((b) => (
          <Link key={b.label} href={hi ? hindiHrefFor(b.href) : b.href} className="trust-pill">
            <span className="trust-pill-head">
              <VerifiedTick />
              <span className="trust-pill-label">{hi ? b.hi : b.label}</span>
              {hi ? null : <span className="trust-pill-hi" lang="hi">{b.hi}</span>}
            </span>
            <span className="trust-pill-divider" aria-hidden="true" />
            <span className="trust-pill-detail">{hi ? b.hiDetail : b.detail}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
