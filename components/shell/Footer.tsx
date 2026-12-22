import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { DATA } from "@/lib/data";
import { ArrowIcon, WhatsAppIcon, PhoneIcon } from "./Icons";
import { BackToTop } from "./BackToTop";
import { OFFICE_HOURS_COMPACT } from "@/lib/content";
import { CLOSED_SESSION, OPEN_SESSION } from "@/lib/admissionSeason";
import { ADDRESS_HI } from "@/lib/hindi";
import { hindiHrefFor } from "@/lib/langTwins";
import type { Lang } from "@/lib/lang";

/**
 * Subset of the live ContactInfo singleton the Footer actually renders.
 * app/layout.tsx fetches getContact() server-side and threads this
 * object through <ConditionalChrome> so the Footer can read live edits
 * from the admin's Contact info tab without crossing the client/server
 * async boundary.
 */
export interface FooterContact {
  phone: string;
  email: string;
  emailPlacement: string;
  whatsapp: string;
  address: string;
  jeecup: string;
  aicte: string;
}

const Col = ({ heading, items, hi = false }: { heading: string; items: [string, string][]; hi?: boolean }) => (
  <div>
    <div style={{ fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "color-mix(in oklab, var(--paper) 50%, transparent)", marginBottom: 18, paddingBottom: 10, borderBottom: "1px solid color-mix(in oklab, var(--paper) 12%, transparent)" }}>{heading}</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 11, fontSize: 14 }}>
      {items.map(([label, route]) => (
        <Link key={label + route} href={route} style={{ color: "color-mix(in oklab, var(--paper) 78%, transparent)", textDecoration: "none", display: "inline-block" }}>{label}</Link>
      ))}
    </div>
  </div>
);

type LinkRow = [en: string, hi: string, route: string];

const COLUMNS: { heading: [en: string, hi: string]; items: LinkRow[] }[] = [
  {
    heading: ["Academics", "शैक्षणिक"],
    items: [
      ["All branches", "सभी ब्रांच", "/courses"],
      ["Placements", "प्लेसमेंट", "/placements"],
      ["Alumni", "पूर्व छात्र", "/alumni"],
      ["Computer Science & Engineering", "कंप्यूटर साइंस एंड इंजीनियरिंग", "/courses/computer-science-engineering"],
      ["Civil Engineering", "सिविल इंजीनियरिंग", "/courses/civil-engineering"],
      ["Electrical Engineering", "इलेक्ट्रिकल इंजीनियरिंग", "/courses/electrical-engineering"],
      ["Mechanical Engineering (Production)", "मैकेनिकल इंजीनियरिंग (प्रोडक्शन)", "/courses/mechanical-engineering-production"],
    ],
  },
  // Admission column — 2026-05-20: added JEECUP Counselling (high-value
  // 18,100/mo head term page that had no footer link previously) and
  // JEECUP from Bihar (geo landing).
  {
    heading: ["Admission", "प्रवेश"],
    items: [
      ["Admission", "प्रवेश", "/admission"],
      ["Fees", "फ़ीस", "/fees"],
      ["Scholarships", "छात्रवृत्ति", "/scholarships"],
      ["Documents", "दस्तावेज़", "/documents"],
      ["Notices & Circulars", "सूचनाएँ और परिपत्र", "/notices"],
      ["JEECUP Guidance", "JEECUP मार्गदर्शन", "/jeecup"],
      ["JEECUP Counselling", "JEECUP काउंसलिंग", "/jeecup-counselling"],
      ["JEECUP from Bihar", "बिहार से JEECUP", "/jeecup-from-bihar"],
      ["Admission from Bihar", "बिहार से प्रवेश", "/admission-from-bihar"],
      ["Apply now", "आवेदन करें", "/apply"],
    ],
  },
  // About & Campus — 2026-05-20: added Affiliations & Approvals
  // (consolidated 7-affiliation page) and Why BIPE (category-leader brand
  // page). Both were route-live but unlinked.
  {
    heading: ["About & Campus", "परिचय और कैंपस"],
    items: [
      ["About", "हमारे बारे में", "/about"],
      ["Affiliations & Approvals", "मान्यता और संबद्धता", "/about/affiliations"],
      ["Why BIPE", "BIPE क्यों", "/why-bipe"],
      ["Private vs Government", "प्राइवेट vs सरकारी", "/private-vs-government-polytechnic"],
      ["Chairman", "अध्यक्ष", "/chairman"],
      ["Director", "निदेशक", "/director"],
      ["Principal", "प्रधानाचार्य", "/principal"],
      ["Teaching", "शिक्षण", "/teaching"],
      ["Facilities", "सुविधाएँ", "/campus"],
      ["Hostel", "छात्रावास", "/hostel"],
      ["Faculty", "संकाय", "/faculty"],
      ["Events", "इवेंट्स", "/events"],
      ["FAQ", "सामान्य प्रश्न", "/faq"],
      ["Blog", "ब्लॉग", "/blog"],
    ],
  },
  // Compliances — 2026-05-20: added AI Policy (route exists, required
  // reading for AI-content disclosure but had no nav entry).
  {
    heading: ["Compliances", "अनुपालन"],
    items: [
      ["Approvals", "स्वीकृतियाँ", "/approvals"],
      ["Mandatory Disclosure", "अनिवार्य प्रकटीकरण", "/mandatory-disclosure"],
      ["Anti-Ragging", "एंटी-रैगिंग", "/anti-ragging"],
      ["Grievance", "शिकायत निवारण", "/grievance"],
      ["AI Policy", "AI नीति", "/ai-policy"],
      ["Privacy", "गोपनीयता", "/privacy"],
      ["Terms", "नियम व शर्तें", "/terms"],
    ],
  },
];

export const Footer = ({ contact, lang = "en" }: { contact?: FooterContact; lang?: Lang } = {}) => {
  // Dec 2026: on a page served in Hindi (/hi/*, Hindi blog posts) the
  // footer reads in Hindi and its links lead to the Hindi version of a
  // page where one exists. ConditionalChrome passes the page's language.
  const hi = lang === "hi";
  const t = (en: string, hiText: string) => (hi ? hiText : en);
  const to = (route: string) => (hi ? hindiHrefFor(route) : route);
  // Prefer the server-fetched live contact (threaded via app/layout.tsx
  // → ConditionalChrome). Fall back to DATA.contact for anything the
  // live object doesn't supply or when the prop is omitted entirely
  // (e.g. local dev with the backend down).
  //
  // PHONE + WHATSAPP PINNED to DATA.contact as of 29 May 2026: the
  // backend admin record at api.bipevns.org was still serving the
  // retired 9198646464 (old voice line) on the Footer's "Call
  // admissions" CTA, even though the static fallback was already on
  // 9415202879. Same backend-override pattern we've fixed on
  // Recruiters / News / StatsBar / WhyBipe earlier in the month: the
  // backend admin row is stale and the static constant is canonical.
  // Re-wire to `contact?.phone || DATA.contact.phone` once the admin
  // record is brought in line. Email + address / etc. still read from
  // the backend because those weren't part of the phone consolidation.
  const C = {
    phone: DATA.contact.phone,
    email: contact?.email || DATA.contact.email,
    emailPlacement: contact?.emailPlacement || DATA.contact.emailPlacement,
    whatsapp: DATA.contact.whatsapp,
    // 29 May 2026 — address PINNED to DATA.contact.address for the
    // same reason as phone above: backend admin row was still
    // serving the long "Village Gajokhar, Post Parsara, Phoolpur,
    // Varanasi 221206, UP" form even after the short-address fix
    // shipped in lib/data.ts. Re-wire to `contact?.address || ...`
    // when the admin record is brought in line.
    address: DATA.contact.address,
    jeecup: contact?.jeecup || DATA.contact.jeecup,
    aicte: contact?.aicte || DATA.contact.aicte,
  };
  return (
    // `cv-auto` (Dec 2026): the footer is ~2,870 px tall on a phone and
    // always below the first screen, so the browser skips laying it out
    // until the visitor scrolls near it (content-visibility, see the
    // .cv-auto rule in app/globals.css). --cv-h / --cv-h-lg reserve its
    // phone / desktop height meanwhile. It already clips its own overflow,
    // so the paint containment this implies changes nothing visible.
    <footer
      className="footer cv-auto"
      style={{ position: "relative", overflow: "hidden", "--cv-h": "2870px", "--cv-h-lg": "1265px" } as CSSProperties}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0.04, backgroundImage: "linear-gradient(var(--paper) 1px, transparent 1px), linear-gradient(90deg, var(--paper) 1px, transparent 1px)", backgroundSize: "96px 96px", pointerEvents: "none" }} />
      <div aria-hidden="true" style={{ position: "absolute", left: "50%", top: "-30%", transform: "translateX(-50%)", width: 900, height: 600, borderRadius: "50%", background: "radial-gradient(ellipse, color-mix(in oklab, var(--brand) 40%, transparent), transparent 65%)", pointerEvents: "none", opacity: 0.5 }} />

      <div className="container" style={{ position: "relative" }}>
        {/* Top accent strip — admissions live indicator */}
        <div style={{
          paddingTop: 36,
          paddingBottom: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
        }}>
          <div className="row" style={{ alignItems: "center", gap: 10 }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%", background: "var(--accent)",
              boxShadow: "0 0 0 4px color-mix(in oklab, var(--accent) 22%, transparent)",
              animation: "pulse 2s infinite",
              display: "inline-block",
            }} />
            <span style={{ color: "var(--accent)", fontWeight: 600 }}>
              {t(`Admissions ${OPEN_SESSION} · Enquiries Open · ${CLOSED_SESSION} Closed`, `प्रवेश ${OPEN_SESSION} · पूछताछ शुरू · ${CLOSED_SESSION} बंद`)}
            </span>
          </div>
          <div style={{ color: "color-mix(in oklab, var(--paper) 50%, transparent)" }}>
            JEECUP {C.jeecup}
          </div>
        </div>

        {/* Brand strip — logo + height-matched institute name + tagline */}
        <div style={{
          paddingTop: 18,
          paddingBottom: 20,
          borderBottom: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
          position: "relative",
        }}>
          {/* Hairline accent gradient at the top of the strip */}
          <div aria-hidden="true" style={{
            position: "absolute", left: 0, right: 0, top: 0,
            height: 1,
            background:
              "linear-gradient(90deg, transparent 0%, color-mix(in oklab, var(--accent) 50%, transparent) 30%, color-mix(in oklab, var(--brand) 80%, transparent) 70%, transparent 100%)",
          }} />

          <div className="bipe-split" style={{
            display: "grid",
            gridTemplateColumns: "auto 1fr auto",
            gap: 24,
            alignItems: "center",
          }}>
            {/* Logo + height-matched institute name (mirrors header BrandMark) */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
              {/* Non-empty alt for Bing Site Scan, which reports alt="" as
                  "missing" on every page; aria-hidden keeps screen readers
                  from announcing it next to the institute name. */}
              <Image
                src="/bipe-logo.svg"
                alt="BIPE logo"
                aria-hidden="true"
                width={2162}
                height={2497}
                style={{
                  height: 56,
                  width: Math.round(56 * 2162 / 2497),
                  display: "block",
                  flexShrink: 0,
                  filter: "brightness(0) invert(1)",
                }}
                draggable={false}
              />
              <span style={{
                display: "inline-flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: 56,
                width: 320,
                flexShrink: 0,
                fontFamily: "var(--font-sans)",
                fontSize: 21,
                lineHeight: 1.2,
                fontWeight: 700,
                letterSpacing: "0.005em",
                textTransform: "uppercase",
                color: "var(--paper)",
                whiteSpace: "nowrap",
              }}>
                <span>Banaras Institute of</span>
                <span>Polytechnic &amp; Engineering</span>
              </span>
            </div>

            {/* Spacer — keeps tagline pinned right on wide screens */}
            <div />

            {/* Tagline + back-to-top — right */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 12,
              paddingLeft: 20,
              borderLeft: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
            }}>
              <div className={hi ? undefined : "serif"} style={{
                fontStyle: hi ? "normal" : "italic",
                fontSize: "clamp(18px, 1.8vw, 24px)",
                lineHeight: 1.1,
                color: "color-mix(in oklab, var(--paper) 92%, transparent)",
                maxWidth: "16ch",
                textAlign: "right",
                letterSpacing: "-0.015em",
              }}>
                {hi ? (
                  <>इंजीनियर बनने की शुरुआत <span style={{ color: "var(--accent)" }}>यहीं से।</span></>
                ) : (
                  <>Engineers <span style={{ color: "var(--accent)" }}>begin</span> here.</>
                )}
              </div>
              <BackToTop />
            </div>
          </div>

        </div>

        {/* CTA + contact strip — three compact matched cards */}
        <div style={{
          padding: "20px 0",
          borderBottom: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr 1.1fr",
          gap: 10,
          alignItems: "stretch",
        }} className="bipe-grid-3">
          {/* CTA card */}
          <div style={{
            padding: "14px 16px",
            borderRadius: 12,
            border: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
            background: "color-mix(in oklab, var(--paper) 5%, transparent)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: hi ? 12 : 9.5,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "color-mix(in oklab, var(--paper) 55%, transparent)",
            }}>
              {t("Take the next step", "अगला कदम")}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              <Link href={to("/apply")} className="btn btn-sm bipe-footer-cta" style={{ background: "var(--paper)", color: "var(--ink)", fontWeight: 600 }}>
                {t("Apply", "पूछताछ करें")} <ArrowIcon size={11} />
              </Link>
              <a href={C.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-sm bipe-footer-cta" style={{ background: "#25D366", color: "#0A1A3F", border: "none" }}>
                <WhatsAppIcon /> WhatsApp
              </a>
              <Link href="/visit" className="btn btn-sm bipe-footer-cta" style={{ color: "var(--paper)", border: "1px solid color-mix(in oklab, var(--paper) 28%, transparent)" }}>
                {t("Visit", "कैंपस देखें")}
              </Link>
            </div>
          </div>

          {/* Phone card */}
          <a
            href={`tel:${C.phone}`}
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              border: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
              background: "color-mix(in oklab, var(--paper) 5%, transparent)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              textDecoration: "none",
              color: "var(--paper)",
              transition: "border-color .2s, background .2s",
            }}
          >
            <span style={{
              width: 32, height: 32, borderRadius: 9,
              background: "color-mix(in oklab, var(--brand) 28%, transparent)",
              color: "var(--paper)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <PhoneIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontFamily: "var(--font-mono)",
                fontSize: hi ? 12 : 9.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "color-mix(in oklab, var(--paper) 55%, transparent)",
              }}>
                {t("Call admissions", "एडमिशन के लिए कॉल करें")}
              </div>
              <div style={{
                fontFamily: "var(--font-mono)",
                fontSize: 16,
                fontWeight: 700,
                color: "var(--paper)",
                letterSpacing: "-0.005em",
                marginTop: 2,
              }}>
                {C.phone}
              </div>
            </div>
          </a>

          {/* Email card — surfaces the placement/admissions inbox the
              team actually monitors (Gmail). The institutional
              info@bipe.ac.in still lives on /contact, the Schema.org
              Organization markup, and as the primary in DATA.contact. */}
          <a
            href={`mailto:${C.emailPlacement}`}
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              border: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
              background: "color-mix(in oklab, var(--paper) 5%, transparent)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              textDecoration: "none",
              color: "var(--paper)",
              transition: "border-color .2s, background .2s",
            }}
          >
            <span style={{
              width: 32, height: 32, borderRadius: 9,
              background: "color-mix(in oklab, var(--accent) 22%, transparent)",
              color: "var(--paper)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 4h12v8H2zM2 4l6 5 6-5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontFamily: "var(--font-mono)",
                fontSize: hi ? 12 : 9.5,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "color-mix(in oklab, var(--paper) 55%, transparent)",
              }}>
                {hi ? "ईमेल · सोम–शनि · 9–5" : `Email · ${OFFICE_HOURS_COMPACT}`}
              </div>
              <div style={{
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--paper)",
                wordBreak: "break-all",
                letterSpacing: "-0.005em",
                marginTop: 2,
              }}>
                {C.emailPlacement}
              </div>
            </div>
          </a>
        </div>

        <div className="bipe-grid-4" style={{ padding: "56px 0 40px", display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr 1fr 1fr", gap: 48, alignItems: "start" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "color-mix(in oklab, var(--paper) 50%, transparent)", marginBottom: 18, paddingBottom: 10, borderBottom: "1px solid color-mix(in oklab, var(--paper) 12%, transparent)" }}>{t("Address", "पता")}</div>
            <p style={{ fontSize: 14, color: "color-mix(in oklab, var(--paper) 75%, transparent)", lineHeight: 1.7, maxWidth: 280 }}>
              {hi ? ADDRESS_HI : C.address}
            </p>
            <Link href={to("/contact")} className="row" style={{ gap: 8, alignItems: "center", marginTop: 18, color: "var(--paper)", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
              <span>{t("Get directions", "रास्ता देखें")}</span>
              <ArrowIcon size={12} />
            </Link>
          </div>
          {COLUMNS.map((c) => (
            <Col
              key={c.heading[0]}
              heading={t(c.heading[0], c.heading[1])}
              hi={hi}
              items={c.items.map(([en, hiLabel, route]) => [t(en, hiLabel), to(route)] as [string, string])}
            />
          ))}
        </div>

        {/* Programmatic SEO clusters previously lived here (Eastern UP
            catchments × 14, Government & Aided × 4, JEECUP Resources × 6,
            BTEUP Resources × 6 = 30 link-farm-shaped entries). Removed
            on Praveen's call 2026-05-26: the wall of repetitive
            "Polytechnic in X" links read as link-farm chrome, hurting
            the institutional trust signal the rest of the site builds.

            Discovery for those 30 pages is preserved by:
              · sitemap.xml (always)
              · in-content cross-link grids on /jeecup ('Procedural
                deep-dives') and /about/affiliations ('BTEUP resources')
              · each catchment template's 'Other Eastern UP catchments'
                grid (peer-links across all 12 town pages)
              · each Resource template's 'Other JEECUP/BTEUP resources'
                grid (peer-links across all 6 resource pages per hub)
              · government-comparison pages link to each other in-prose

            Modern Google weights contextual links materially higher
            than footer/sidebar clusters; sitemap + peer cross-links
            carry the discovery weight without the link-farm look. */}

        {/* Social handles strip — Phase-2 audit: surface real handles */}
        <div style={{
          padding: "26px 0",
          borderTop: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)",
          display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 18,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "color-mix(in oklab, var(--paper) 55%, transparent)" }}>
              {t("Follow BIPE", "BIPE को फ़ॉलो करें")}
            </span>
            {DATA.social
              // DATA.social is the canonical sameAs source for schema.org
              // (consumed by app/layout.tsx). It includes entity-binding
              // entries that aren't follow-able social channels —
              // Wikidata (Q139892164) and the Google Business Profile
              // short URL — both filtered out of the visible footer
              // strip so they feed schema only. Any future non-social
              // identifier (ROR, ORCID, etc.) can extend this list
              // using the same domain-substring pattern.
              .filter(
                (s) =>
                  !s.url.includes("wikidata.org") &&
                  !s.url.includes("maps.app.goo.gl") &&
                  !s.url.includes("g.page"),
              )
              .map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "8px 14px", borderRadius: 999,
                border: "1px solid color-mix(in oklab, var(--paper) 18%, transparent)",
                background: "color-mix(in oklab, var(--paper) 4%, transparent)",
                color: "var(--paper)", textDecoration: "none",
                fontSize: 13, fontWeight: 600,
              }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "color-mix(in oklab, var(--paper) 55%, transparent)" }}>{s.name}</span>
                <span>@{s.handle}</span>
              </a>
            ))}
          </div>
          <div className="row" style={{ gap: 18, fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.14em", textTransform: "uppercase", flexWrap: "wrap" }}>
            <Link href="/terms" style={{ color: "color-mix(in oklab, var(--paper) 65%, transparent)", textDecoration: "none" }}>{t("Terms", "नियम व शर्तें")}</Link>
            <span style={{ color: "color-mix(in oklab, var(--paper) 30%, transparent)" }}>·</span>
            <Link href="/privacy" style={{ color: "color-mix(in oklab, var(--paper) 65%, transparent)", textDecoration: "none" }}>{t("Privacy", "गोपनीयता")}</Link>
          </div>
        </div>

        {/*
          Trust-signal line — Phase 1.5 keyword strategy (May 2026).
          BTE UP keywords aggregate to 823k+/mo but the SERP is owned
          by bteup.ac.in. The affiliation is best used as a constant
          trust signal across every page — so we render it in the
          footer, visible site-wide.
        */}
        <div style={{ padding: "16px 0 14px", borderTop: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)" }}>
          <p style={{
            margin: 0,
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "color-mix(in oklab, var(--paper) 60%, transparent)",
            lineHeight: 1.5,
          }}>
            <Link href="/approvals" style={{ color: "color-mix(in oklab, var(--paper) 85%, transparent)", textDecoration: "none" }}>
              {t(`Affiliated to BTE UP · Approved by AICTE · Code ${C.jeecup}`, `BTE UP से संबद्ध · AICTE से स्वीकृत · कोड ${C.jeecup}`)}
            </Link>
          </p>
        </div>

        <div style={{ padding: "20px 0 28px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14, fontSize: 12, color: "color-mix(in oklab, var(--paper) 55%, transparent)", alignItems: "center", borderTop: "1px solid color-mix(in oklab, var(--paper) 14%, transparent)" }}>
          <div>{t("© 2026 Banaras Institute of Polytechnic & Engineering.", "© 2026 बनारस इंस्टीट्यूट ऑफ़ पॉलिटेक्निक एंड इंजीनियरिंग।")}</div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: hi ? 12 : 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "color-mix(in oklab, var(--paper) 45%, transparent)" }}>
              {t("Phoolpur · Varanasi · since 2010", "फूलपुर · वाराणसी · 2010 से")}
            </div>

            {/* Designed & developed credit */}
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              paddingLeft: 18,
              borderLeft: "1px solid color-mix(in oklab, var(--paper) 18%, transparent)",
            }}>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: hi ? 12 : 10,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "color-mix(in oklab, var(--paper) 45%, transparent)",
              }}>
                {t("Designed & developed by", "डिज़ाइन और डेवलपमेंट")}
              </span>
              <a
                href="https://sortstring.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SortString — design and development partner for BIPE (opens in a new tab)"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                  // Lift opacity slightly on hover so the link is
                  // discoverable without disturbing the muted footer
                  // composition at rest.
                  transition: "opacity .15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = ""; }}
              >
                <Image
                  src="/credit-logo.png"
                  // Was just "SortString" — that gave Google a bare agency
                  // name on every BIPE page footer with no context. Made
                  // it self-describing so the alt text matches what
                  // sighted users see ("Designed & developed by …").
                  alt="SortString — design and development partner for BIPE"
                  width={1700}
                  height={750}
                  priority={false}
                  style={{
                    height: 44,
                    width: "auto",
                    display: "block",
                    opacity: 0.92,
                  }}
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
