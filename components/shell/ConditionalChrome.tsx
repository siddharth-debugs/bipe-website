"use client";

import { usePathname } from "next/navigation";
import { AdmissionSeasonBar } from "./AdmissionSeasonBar";
import { Nav } from "./Nav";
import { Footer, type FooterContact } from "./Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { WhatsAppFAB } from "./WhatsAppFAB";
import { CallFAB } from "./CallFAB";
import { StickyCTA } from "./StickyCTA";
import { TrustBadgeStrip } from "./TrustBadgeStrip";
import { InquiryPopup } from "./InquiryPopup";
import { CommandKLauncher } from "./CommandKLauncher";
import { normalisePath } from "@/lib/langTwins";
import { useLang } from "@/lib/lang";

// CommandK (⌘K palette) and InquiryModal (enquiry popup) render nothing
// until the visitor triggers them. Jun 2026 moved both out of the initial
// bundle with next/dynamic({ ssr: false }) — but that still downloaded and
// ran their chunks (~120 KB over the wire: the palette's whole search
// corpus, the popup's form + Radix Select) straight after hydration on
// every page view, while the homepage hero photo was still loading.
// Dec 2026: only their triggers ship now. CommandKLauncher listens for
// Cmd/Ctrl+K and the Nav search button; InquiryPopup holds the popup's
// engagement/route/frequency rules. Each fetches its real component only
// at the moment it opens.

/**
 * The public site's Nav + Footer + scroll-reveal observer should NOT
 * appear on the /admin dashboard. This client component reads the
 * pathname and conditionally mounts them.
 *
 * `contact` is fetched server-side in app/layout.tsx (via getContact())
 * and threaded through here so the Footer — which renders the address,
 * phone, email, WhatsApp link, JEECUP code, etc. — can pick up live
 * edits from the admin panel without an SSR boundary issue. Falling
 * back to DATA.contact happens inside the Footer itself.
 */
export function ConditionalChrome({
  children,
  contact,
}: {
  children: React.ReactNode;
  contact?: FooterContact;
}) {
  // normalisePath turns "/index" — what usePathname() returns when Vercel
  // regenerates the home page in the background — back into "/". Without
  // it the regenerated home page was served with the plain top trust strip
  // instead of "top-home", so phones got the strip above the hero again
  // (undoing the 2 Dec 2026 LCP fix) and the HTML disagreed with the
  // browser's render. See lib/langTwins.ts.
  const path = normalisePath(usePathname() ?? "/");
  // The page's language: the footer and the trust strip are not client
  // components on their own (the homepage renders a strip from the server),
  // so they get it as a prop rather than reading the context.
  const { lang } = useLang();
  const isAdmin = path.startsWith("/admin");
  // Ad landing pages (/lp/*) run chrome-free — one message, one form, no nav
  // or footer to leak the click. The page supplies its own minimal layout.
  const isLanding = path.startsWith("/lp");

  if (isAdmin) {
    return <>{children}</>;
  }
  if (isLanding) {
    return (
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
    );
  }

  return (
    <>
      {/* Above <Nav> so the admission cycle is the first thing on the page.
          Replaces JeecupCounsellingBanner, which was round-driven and hid
          itself on 16 Aug, leaving the top of the site silent about the
          closed session. See components/shell/AdmissionSeasonBar.tsx. */}
      <AdmissionSeasonBar />
      <Nav />
      {/* Homepage: on phones the strip moves below the hero (TrustBadgeStrip). */}
      <TrustBadgeStrip placement={path === "/" ? "top-home" : "top"} lang={lang} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer contact={contact} lang={lang} />
      <WhatsAppFAB />
      <CallFAB />
      <StickyCTA />
      <InquiryPopup />
      <CommandKLauncher />
      <RevealObserver />
    </>
  );
}
