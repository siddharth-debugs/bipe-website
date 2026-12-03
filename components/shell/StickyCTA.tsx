"use client";

// next/link with its viewport prefetch held until the page has loaded —
// see PrefetchAfterLoadLink.tsx (Dec 2026, homepage LCP).
import { PrefetchAfterLoadLink as Link } from "./PrefetchAfterLoadLink";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ADMISSIONS_LABEL, ADMISSIONS_LABEL_HI, ENTRANCE_EXAM, INSTITUTE_CODE } from "@/lib/admissionSeason";
import { useLang } from "@/lib/lang";
import { WA_TOGGLE_EVENT } from "@/components/shell/WhatsAppFAB";

/**
 * Bottom admissions bar — a persistent banner: headline + subtext + a
 * single accent CTA. The always-on "invite" so an interested visitor never
 * has to scroll-hunt for the CTA; complements the gentle engagement popup.
 * No WhatsApp here — the floating FAB already covers it.
 *
 * No dismiss / minimise (per owner, Jun 2026): it stays put as a permanent
 * invite rather than collapsing to a pill. Context-aware CTA — "Register" →
 * Early Seat Registration on the JEECUP pages, "Apply" → /apply elsewhere.
 * Mobile-only (desktop keeps "Apply" in the top nav); hidden on /apply +
 * /early-registration where the page's own form is the CTA. The WhatsApp
 * FAB sits at bottom:84px to clear it.
 */
export const StickyCTA = () => {
  const pathname = usePathname() ?? "/";
  // Dec 2026: Hindi wording on pages served in Hindi (/hi/*, Hindi blog posts).
  const { lang } = useLang();
  const hi = lang === "hi";
  const hidden = pathname.startsWith("/apply") || pathname.startsWith("/hi/apply") || pathname.startsWith("/early-registration");

  // 30 Nov 2026: on phones the floating WhatsApp bubble sat on top of the
  // hero and form buttons. While this bar is showing, the bubble hides
  // (CSS keys off this body class) and its button lives inside the bar.
  useEffect(() => {
    if (hidden) return;
    document.body.classList.add("has-cta-bar");
    return () => document.body.classList.remove("has-cta-bar");
  }, [hidden]);

  // Hidden where the page's own form is the CTA.
  if (hidden) return null;

  // Always drives to the free enquiry funnel (per owner); only the title
  // adapts to context. The sub-line stays short enough not to be cut off
  // on a 360-pixel phone.
  const onJeecup = pathname.startsWith("/jeecup");
  const copy = hi
    ? {
        title: ADMISSIONS_LABEL_HI,
        sub: `पूछताछ शुरू · कोड ${INSTITUTE_CODE}`,
        href: "/hi/apply",
        cta: "पूछताछ",
      }
    : {
        title: onJeecup ? `${ENTRANCE_EXAM} · code ${INSTITUTE_CODE}` : ADMISSIONS_LABEL,
        sub: onJeecup ? "Plan your choices with us" : `Enquiries open · code ${INSTITUTE_CODE}`,
        href: "/early-registration",
        cta: "Enquire",
      };

  return (
    <div className="cta-bar" role="region" aria-label={hi ? "प्रवेश" : "Admissions"}>
      <div className="cta-bar-text">
        <div className="cta-bar-title">{copy.title}</div>
        <div className="cta-bar-sub">{copy.sub}</div>
      </div>
      <button
        type="button"
        className="cta-bar-wa"
        data-wa-trigger=""
        aria-label={hi ? "WhatsApp पर BIPE से बात करें" : "Chat with BIPE on WhatsApp"}
        onClick={() => window.dispatchEvent(new Event(WA_TOGGLE_EVENT))}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.93 11.93 0 0 0 12.04 0C5.45 0 .09 5.36.09 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.94 11.94 0 0 0 5.82 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.48-8.43ZM12.05 21.86h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.69.97.99-3.6-.24-.37a9.9 9.9 0 0 1-1.52-5.31c0-5.48 4.46-9.94 9.94-9.94 2.66 0 5.15 1.03 7.03 2.91a9.87 9.87 0 0 1 2.92 7.03c0 5.48-4.46 9.94-9.94 9.94Zm5.45-7.45c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.07 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35Z" />
        </svg>
      </button>
      <Link href={copy.href} className="cta-bar-action">
        {copy.cta}
      </Link>
    </div>
  );
};
