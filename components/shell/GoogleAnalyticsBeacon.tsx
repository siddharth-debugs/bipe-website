"use client";

import Script from "next/script";
import { ANALYTICS_SESSION } from "@/lib/admissionSeason";
import { useAfterLoadIdle } from "./afterLoadIdle";

/**
 * Google Analytics 4 integration for BIPE.
 *
 * Why a wrapper:
 *
 *   1. app/layout.tsx is a Server Component, and the consent-mode-
 *      default <Script> tag below needs `strategy="beforeInteractive"`
 *      which Next.js routes through a client boundary cleanly when
 *      everything is inside a 'use client' wrapper.
 *
 *   2. Symmetric to AnalyticsBeacon.tsx (Vercel Analytics wrapper).
 *      Keeping both telemetry stacks in components/shell/*Beacon.tsx
 *      makes them easy to find/audit when CWV work needs to defer
 *      or remove either one.
 *
 * Two telemetry stacks · separate concerns:
 *
 *   Vercel Analytics  →  CWV + visitor counts (Real User Monitoring).
 *                        Free, light, ~35 KB deferred chunk.
 *   GA4               →  user behaviour, funnels, source/medium,
 *                        first-party event tracking. The actionable
 *                        layer.
 *
 *   First-party events shipped May 2026 (via lib/analytics.ts +
 *   components/shell/OutboundTracker.tsx):
 *
 *     call_click       — tel: tap (auto, delegated)
 *     whatsapp_click   — wa.me/ tap (auto, delegated)
 *     mailto_click     — mailto: tap (auto, delegated)
 *     apply_submit     — /apply form success
 *     contact_submit   — /contact form success
 *     visit_submit     — /visit form success
 *     enquiry_submit   — inquiry popup + homepage inline form success
 *
 *   Mark these as conversion events in GA4 → Admin → Events to
 *   surface them as key metrics on dashboards.
 *
 *   They coexist intentionally — VA tracks "is the site fast?", GA4
 *   tracks "is the funnel working?". Different questions, both worth
 *   answering.
 *
 * DPDP Act 2023 · consent mode v2 — calibrated default:
 *
 *   India's Digital Personal Data Protection Act (Sep 2023) requires
 *   explicit consent for non-essential cookies. We initialise Google
 *   Consent Mode v2 with a calibrated default that balances DPDP-
 *   awareness against the need for real analytics data:
 *
 *     ad_storage           denied   (no advertising cookies)
 *     ad_user_data         denied   (no user data shared for ads)
 *     ad_personalization   denied   (no ad personalization)
 *     analytics_storage    granted  (analytics cookies + full events)
 *
 *   Why analytics_storage is granted (revised 25 May 2026):
 *
 *     The original setup denied analytics_storage too. That caused
 *     GA4 to send "consent state pings" rather than full pageview
 *     events. Those pings reach Google but only surface as Consent
 *     Mode-modeled totals — and modeled data needs a baseline to
 *     extrapolate from, which a brand-new property doesn't have.
 *     Result: Realtime showed zero users for days/weeks, blocking
 *     validation of the setup.
 *
 *     Granting analytics_storage while denying ad_* gives BIPE the
 *     real-time tracking it needs today, while still blocking the
 *     truly sensitive layer (cross-site ad personalization, audience
 *     sharing with Google Ads). This is the posture most professional
 *     Indian institutional sites operate in — analytics work, ad-tech
 *     doesn't.
 *
 *   What's now tracked (analytics granted):
 *     - Full pageview events (real, not modeled)
 *     - Session continuity (user_id cookies, _ga cookie)
 *     - New vs returning user split
 *     - Cross-session journeys + retention
 *     - Source / medium / referrer
 *     - All enhanced-measurement events (scrolls, outbound clicks,
 *       file downloads, site search, video engagement)
 *
 *   What's still blocked (ad_* denied):
 *     - Google Ads remarketing audiences
 *     - Ad personalization / user data sharing with Google Ads
 *     - Audience segment exports for Google Ads campaigns
 *
 *   Future hardening: once BIPE has a consent banner that lets users
 *   actively opt in/out, we can default analytics_storage back to
 *   'denied' and grant on acceptance via gtag('consent','update',...).
 *   That's the full-DPDP posture; it requires UI work and shouldn't
 *   block initial analytics validation.
 *
 * Performance / INP:
 *
 *   - The consent-mode script is tiny (<1 KB inline) and runs
 *     synchronously before paint. No INP impact.
 *   - gtag.js loading "afterInteractive" (right after hydration) overlapped
 *     the early-interaction window and showed up in the blog INP trace
 *     (GSC mobile INP ~240ms, Jun 2026), so it was moved to idle (Jun
 *     2026). Dec 2026: idle alone still let its ~180 KB download start
 *     before the homepage hero photo had painted (mobile Lighthouse LCP
 *     5.6 s), so it now waits for afterLoadIdle() — the window `load`
 *     event (which includes the hero) plus an idle moment, or the
 *     visitor's first tap/scroll/key, whichever comes first, 5 s cap.
 *     See components/shell/afterLoadIdle.ts.
 *   - No data loss: the inline script below installs the dataLayer stub
 *     AND queues `js` + `config` before anything else can run, so the
 *     page view and every event fired before gtag.js arrives
 *     (call_click, whatsapp_click, enquiry_submit, apply_submit …) are
 *     QUEUED behind the config and replayed in order once it loads.
 *     Queuing `config` here (instead of when gtag.js mounts, as
 *     @next/third-parties' <GoogleAnalytics> did) also closes a gap
 *     where an event fired before the mount sat AHEAD of the config in
 *     the queue — and gtag.js drops those: in a Dec 2026 test a call_click
 *     fired before the idle mount never reached GA under the old setup,
 *     and arrives (right after the page_view) under this one.
 *
 * Env var:
 *
 *   NEXT_PUBLIC_GA_ID  e.g. G-BRMGGQMXP8
 *   Set in Vercel → Settings → Environment Variables. Component
 *   renders nothing if the env var is missing — safe for local dev
 *   and preview deployments without polluting analytics.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function GoogleAnalyticsBeacon() {
  // True once the page has loaded and gone idle (or the visitor
  // interacted) — see the "Performance / INP" note above.
  const ready = useAfterLoadIdle();
  if (!GA_ID) return null;

  return (
    <>
      {/*
        Consent Mode v2 — analytics granted, ad-tech denied (calibrated
        default). Initialised BEFORE gtag.js so the GA4 loader reads
        the consent state correctly on first event dispatch.

        admission_session (the session each visit counts toward, e.g.
        2027-28) is passed as a `config` parameter so that every hit
        carries it — page views and automatic events included. It must
        stay there: from 30 Nov to Dec 2026 it was a separate
        gtag('set', …) line, which gtag.js did not put on any hit, so GA4
        showed "(not set)" on every page_view (checked 29 Dec 2026).
        Registered in GA4 as an event-scoped custom dimension.

        `js` + `config` (Dec 2026) are the two commands the standard
        gtag snippet queues next — the same ones @next/third-parties'
        <GoogleAnalytics> used to push when it mounted. Queuing them here,
        right after consent, means the config (and the page_view
        it sends) always precedes any event in the queue, however late
        gtag.js itself is loaded below.
      */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document --
          false positive: the rule checks which FILE the <Script> literal sits in, not
          where it renders. This component is rendered from app/layout.tsx (see its
          <GoogleAnalyticsBeacon /> in the body), which is exactly where
          beforeInteractive is valid. The strategy is load-bearing: Consent Mode v2
          must initialise before gtag.js, per the comment above. */}
      <Script id="ga4-consent-default" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'granted',
            wait_for_update: 500,
          });
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(GA_ID)}, { admission_session: ${JSON.stringify(ANALYTICS_SESSION)} });
        `}
      </Script>
      {/* gtag.js itself loads only after the page has loaded and gone
          idle, or on the first interaction (LCP + INP). It then drains
          the queue above in order. */}
      {ready && (
        <Script
          id="ga4-gtag-js"
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
