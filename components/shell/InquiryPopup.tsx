"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

/**
 * When to show the site-wide enquiry popup — and nothing else.
 *
 * The popup itself (components/shell/InquiryModal.tsx) brings the shared
 * WhatsAppForm plus FormSelect, i.e. Radix Select and Floating UI: ~35 KB
 * over the wire. ConditionalChrome used to mount the whole thing with
 * next/dynamic({ ssr: false }), which still downloaded and evaluated all of
 * it right after hydration on every page view, even though the popup can
 * only appear once the visitor has scrolled half the page (or after 35 s,
 * or on desktop exit-intent) and most page views never show it. On the
 * homepage that download overlapped the hero photo, the LCP element
 * (mobile Lighthouse, Dec 2026).
 *
 * So the trigger logic — route gate, frequency cap, engagement listeners —
 * lives here, in a few hundred bytes that ship with the shell, and the
 * modal's chunk is fetched only at the moment it is about to open. Fetching
 * ~35 KB takes a fraction of a second, and nobody can tell the popup
 * appeared at 52% scroll instead of 50%.
 *
 * Behaviour is unchanged from the single-component version (rules below were
 * moved here verbatim from InquiryModal.tsx):
 *
 * Trigger: engagement-based — fires when the visitor scrolls past ~50% or
 * shows desktop exit-intent (35s fallback), NOT on a blind short timer.
 * Tuned down 8 Jun 2026 after Clarity showed the old full-screen 3s popup
 * interrupting blog readers before they'd read anything. Also gated:
 *   - NEVER on /blog/* — those are the Google-organic landing pages where
 *     a content-covering popup risks the mobile intrusive-interstitial
 *     ranking penalty. The in-content CTA + the WhatsApp FAB carry the ask
 *     there instead.
 *   - frequency-capped — at most once per browsing SESSION (so it
 *     returns on the visitor's next visit, not only after 7 days), and
 *     not for 90 days after they've already submitted a lead.
 * `dismissedRef` also keeps it shut for the rest of the current view once
 * closed.
 */
const InquiryModal = dynamic(
  () => import("./InquiryModal").then((m) => m.InquiryModal),
  { ssr: false },
);

export function InquiryPopup() {
  const [open, setOpen] = useState(false);
  // Keeps the popup closed for the rest of this navigation once the
  // visitor has dismissed or submitted it — the trigger effect would
  // otherwise re-arm on rerenders that remount the component.
  const dismissedRef = useRef(false);
  const pathname = usePathname();

  // ─── Trigger: engagement (#3), gated by route (#1) + freq cap (#2) ──────
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (dismissedRef.current) return;
    // #1 — never on blog posts (a content-covering interstitial on the
    // Google-organic landing pages risks the mobile ranking penalty), nor
    // on pages built around their own primary form — /apply and
    // /early-registration — where the generic enquiry popup just competes
    // with the form the visitor came to fill (found in preview, Jun 2026).
    const NO_POPUP = ["/blog", "/apply", "/hi/apply", "/early-registration"];
    if (pathname && NO_POPUP.some((p) => pathname.startsWith(p))) return;
    // #2 — frequency cap: at most once per BROWSING SESSION (so a
    // visitor who closes it without enquiring sees it again on their
    // next visit), and not for 90 days after they've left a real lead.
    const DAY = 86_400_000;
    const now = Date.now();
    try {
      const lead = Number(localStorage.getItem("bipe_inq_lead") || 0);
      if (lead && now - lead < 90 * DAY) return;
      // Session-scoped, not 7-day: clears when the tab/session ends.
      if (sessionStorage.getItem("bipe_inq_shown")) return;
    } catch {
      /* storage blocked (private mode) — fall through and show once */
    }
    // #3 — show on ENGAGEMENT, not a blind short timer: when the visitor
    // scrolls past ~50% (genuine interest) or shows desktop exit-intent. A
    // long 35s fallback still reaches readers who don't scroll (short
    // pages) without the old 3s interruption.
    let done = false;
    let timer = 0;
    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onExitIntent);
    };
    const fire = () => {
      if (done || dismissedRef.current) return;
      done = true;
      cleanup();
      setOpen(true);
      try {
        // Per-session flag — shows once per visit, returns next session.
        sessionStorage.setItem("bipe_inq_shown", "1");
      } catch {
        /* ignore */
      }
    };
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.5) fire();
    }
    function onExitIntent(e: MouseEvent) {
      if (e.clientY <= 0 && !e.relatedTarget) fire();
    }
    timer = window.setTimeout(fire, 35000);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onExitIntent);
    return cleanup;
    // Re-evaluate on SPA navigation so route + cap checks apply per page.
  }, [pathname]);

  const close = useCallback(() => {
    dismissedRef.current = true;
    setOpen(false);
  }, []);
  const onLead = useCallback(() => {
    dismissedRef.current = true;
  }, []);

  if (!open) return null;
  return <InquiryModal onClose={close} onLead={onLead} />;
}
