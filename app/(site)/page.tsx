import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { metadataFor } from "@/lib/seo";
import { getBranchesMapped, getPageSection } from "@/lib/content";
import type { Stat, WhyItem, Facility, JeecupStep } from "@/lib/data";
import { JeecupCounsellingBanner } from "@/components/home/JeecupCounsellingBanner";
import { bannerRoundAt } from "@/lib/jeecupBannerRounds";
import { HeroFull } from "@/components/home/HeroFull";
import { TrustBadgeStrip } from "@/components/shell/TrustBadgeStrip";
import { BIPE_IMG } from "@/lib/images";
import { StatsBar } from "@/components/home/StatsBar";
import { Leadership } from "@/components/home/Leadership";
import { Recruiters } from "@/components/home/Recruiters";
import { ScholarshipStrip } from "@/components/home/ScholarshipStrip";
import { WhyBipe } from "@/components/home/WhyBipe";
import { JeecupSteps } from "@/components/home/JeecupSteps";
import { AdmissionGuides } from "@/components/home/AdmissionGuides";
import { CampusLife } from "@/components/home/CampusLife";
import { Testimonials } from "@/components/home/Testimonials";
import ReviewsCarousel from "@/components/home/ReviewsCarousel";
import { News } from "@/components/home/News";
import { FinalCTA } from "@/components/home/FinalCTA";
import { BelowFold } from "@/components/home/BelowFold";

/**
 * Below-the-fold client components deferred via next/dynamic.
 *
 * Why: GSC's INP report (May 2026) flagged 303ms on mobile. Each
 * 'use client' component on the page contributes to hydration cost
 * on first interaction. Below-the-fold heavy ones (form state,
 * setInterval timers, carousel state) cost most.
 *
 * ssr: true means the HTML still renders server-side (preserves SEO
 * content + LCP), but the JS chunk loads in a separate request that
 * Next.js's chunk-priority logic can defer until after the visible
 * portion has hydrated.
 *
 *   InlineApply   — form with useState x4 + fetch handler.
 *                   Biggest hydration cost on the homepage.
 *   Countdown     — has setInterval timer in useEffect; chunk runs
 *                   continuously after mount.
 *   Branches      — carousel state with CrossfadeSlider; multiple
 *                   useState calls per branch card.
 *
 * Other client components on the homepage (StatsBar, Counter, WhyBipe,
 * JeecupSteps, CampusLife, Testimonials, News, FinalCTA) are either
 * (a) above the fold OR (b) small enough that chunk-split overhead
 * outweighs the deferral benefit. Left as direct imports.
 */
const Countdown = dynamic(
  () => import("@/components/home/Countdown").then((m) => m.Countdown),
  { ssr: true },
);
const Branches = dynamic(
  () => import("@/components/home/Branches").then((m) => m.Branches),
  { ssr: true },
);
const InlineApply = dynamic(
  () => import("@/components/home/InlineApply").then((m) => m.InlineApply),
  { ssr: true },
);

export async function generateMetadata(): Promise<Metadata> { return metadataFor("home"); }

/**
 * Pluck an `items` array from a generic PageSection's content, falling
 * back to undefined when missing or unpublished so the component's own
 * static-DATA fallback kicks in cleanly.
 */
function itemsFromSection<T>(section: Awaited<ReturnType<typeof getPageSection>>): T[] | undefined {
  if (!section || !section.is_published) return undefined;
  const raw = (section.content as { items?: unknown }).items;
  return Array.isArray(raw) ? (raw as T[]) : undefined;
}

export default async function HomePage() {
  // Fetch every backend-fed surface in parallel so the home page
  // doesn't gain a sequential waterfall of round-trips. All getters
  // share the same 5-min in-memory bundle cache underneath so this is
  // effectively one network call.
  const [branches, sStats, sWhy, sFacilities, sSteps] = await Promise.all([
    getBranchesMapped(),
    getPageSection("home", "stats"),
    getPageSection("home", "why-bipe"),
    getPageSection("home", "facilities"),
    getPageSection("home", "jeecup-steps"),
  ]);

  // Hero preload variables (heroBaseUrl, cloudinaryWidthUrl,
  // heroPreloadWidths, heroSrcSet, heroPreloadHref) were removed
  // alongside the custom <link rel="preload"> below. See the JSX
  // comment for the LCP-regression context.

  return (
    <div className="page-enter">
      {/*
        Custom <link rel="preload"> for the hero was REMOVED (May 24, 2026).
        GSC CrUX flagged 4.3s LCP on mobile; one of the causes was that
        the hero was being preloaded TWICE — once by this explicit <link>
        and once by Next.js's auto-preload that's generated whenever an
        <Image priority> renders. The duplicate preload didn't perfectly
        match URLs (one had w_1080 in href, the other had a different
        fallback), so the browser was fetching the hero twice instead of
        deduplicating.

        Next.js's auto-preload — emitted from the <Image priority> in
        components/home/HeroFull.tsx — is now the single source of truth.
        It generates the same srcset that the rendered <img> uses, so the
        preload URL is GUARANTEED to match the image the browser actually
        loads. No risk of a "wrong variant preloaded" bug.

        If LCP doesn't improve from this fix, the next lever is enabling
        Cloudinary's account-level Auto-AVIF toggle (user action) — the
        hero is currently served as JPEG because f_auto falls back to
        JPEG when AVIF is disabled at the account.
      */}
      <HeroFull />
      {/* Phones only: the credentials strip, moved here from above the hero
          (ConditionalChrome hides that copy at ≤ 640 px on this page). */}
      <TrustBadgeStrip placement="after-hero" />

      {/* JEECUP 2026 counselling announcement — auto-rolls Round 1 → 2 → 3 as
          each choice-filling window closes, then hides after Round 3 (25 Jul).
          Schedule + copy live in lib/jeecupBannerRounds.ts; the client component
          re-checks the live clock so it flips at the exact IST threshold with no
          manual edits. The server passes the build-time round so hydration matches. */}
      {/* eslint-disable-next-line react-hooks/purity --
      this file is a Server Component (no "use client"), so this render
      happens once on the server and the clock read is the intended
      mechanism: it hands the client component a build-time value to
      hydrate against, exactly as the note above describes. The rule's
      hazard -- a render whose output silently drifts between client
      renders -- cannot arise here. */}
      <JeecupCounsellingBanner initialN={bannerRoundAt(Date.now())?.n ?? 0} />
      {/* 30 Nov 2026: the Aug 2026 <DirectorAnnouncement /> band was retired
          here, as its own note asked once the appointment stopped being news.
          /director and the <Leadership /> band below carry it permanently, and
          the homepage no longer shows the Director twice in two screens. */}
      {/*
        StatsBar is no longer wired to the backend PageSection.
        Reason 28 May 2026: the Django admin had stale stats
        ("1,000+ Successful alumni · Mahindra · Tata · BEL") that
        contradicted the canonical 2,200+ alumni network / 1,363
        TPO-verified placements maintained in lib/data.ts. Until the
        backend admin UI is brought in line, the homepage reads
        stats from DATA.stats (default fallback inside StatsBar) so
        the canonical numbers stay consistent with the rest of the
        site. Re-wire items={itemsFromSection<Stat>(sStats)} when
        the backend stats row is verified clean.
      */}
      <StatsBar />
      {/* Everything from here down starts below the first screen on
          every viewport, so each section is wrapped in <BelowFold>: the
          browser skips laying it out until the visitor scrolls near it,
          which keeps that work (and its fonts and lazy images) out of the
          window before the hero photo paints. h / hLg = rendered height
          on phones / desktop, Dec 2026. See components/home/BelowFold.tsx. */}
      {/* Leadership band (Aug 2026) — Chairman, Director, Principal.
          Placed immediately after the numbers and above the recruiter
          marquee: the appointment of Prof. (Dr.) S. P. Tewari, a
          38-year IIT (BHU) professor, as Director is the strongest
          credibility signal on the homepage and was previously not
          represented here at all (the homepage carried no leadership
          surface before this). */}
      <BelowFold h={1170} hLg={790}><Leadership /></BelowFold>
      <BelowFold h={110} hLg={156}><Recruiters /></BelowFold>
      {/* 28 May 2026 — Trust 50% scholarship strip added per user
          direction. Anchors the top-2,000-JEECUP-rank / 50% offer
          right under the recruiter marquee so strong candidates see
          it before they leave the homepage. /scholarships carries the
          full policy + Hindi FAQ; /fees Scenario card 02 carries the
          worked-example net figure (₹15,075/year). */}
      <BelowFold h={470} hLg={298}><ScholarshipStrip /></BelowFold>
      <BelowFold h={1030} hLg={560}><Countdown /></BelowFold>
      {/* WhyBipe items also pinned to DATA.whyBipe (28 May 2026) for the
          same reason as StatsBar above: the backend CMS still carries the
          stale "Eastern UP-built. Thousands placed." text contradicting
          the canonical 1,363 / regional-positioning instructions. Restore
          items={itemsFromSection<WhyItem>(sWhy)} once the backend admin
          record is brought in line. */}
      <BelowFold h={1930} hLg={1660}><WhyBipe /></BelowFold>
      <BelowFold h={1020} hLg={790}><Branches branches={branches} /></BelowFold>
      <BelowFold h={1500} hLg={840}><JeecupSteps items={itemsFromSection<JeecupStep>(sSteps)} /></BelowFold>
      <BelowFold h={1340} hLg={640}><AdmissionGuides /></BelowFold>
      <BelowFold h={2430} hLg={1090}><CampusLife items={itemsFromSection<Facility>(sFacilities)} /></BelowFold>
      <BelowFold h={770} hLg={890}><Testimonials /></BelowFold>
      <BelowFold h={930} hLg={710}><InlineApply /></BelowFold>
      <BelowFold h={580} hLg={570}><ReviewsCarousel /></BelowFold>
      <BelowFold h={1580} hLg={810}><News /></BelowFold>
      <BelowFold h={1260} hLg={700}><FinalCTA /></BelowFold>
    </div>
  );
}

