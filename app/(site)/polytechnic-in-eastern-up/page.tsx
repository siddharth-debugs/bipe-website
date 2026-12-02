import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { metadataFor, breadcrumbJsonLd } from "@/lib/seo";
import { ArrowIcon, WhatsAppIcon } from "@/components/shell/Icons";
import { CATCHMENTS, EASTERN_UP_HUB_PATH, catchmentHref, hasOwnPage } from "@/lib/catchments";
import { ENQUIRE_LABEL, ENTRANCE_EXAM, INSTITUTE_CODE, OPEN_SESSION } from "@/lib/admissionSeason";
import { DATA } from "@/lib/data";

/**
 * /polytechnic-in-eastern-up — one page for the eastern-UP districts.
 *
 * Replaced eight thin /polytechnic-in-[district] pages on 2 Dec 2026
 * (Mirzapur, Azamgarh, Mau, Ballia, Sonbhadra, Sultanpur, Pratapgarh,
 * Gorakhpur): Search Console showed 0–8 impressions each over three
 * months and Google had left them "discovered – not indexed". Each of
 * those districts now has a section here (id = its slug) and its old
 * address redirects to that section. Jaunpur, Chandauli, Ghazipur and
 * Bhadohi keep their own pages — see STANDALONE_CATCHMENT_SLUGS.
 *
 * Every fact on this page comes from lib/catchments.ts or lib/data.ts;
 * don't add distances, routes or claims here that those don't carry.
 */

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("polytechnicInEasternUp");
}

const BY_DISTANCE = [...CATCHMENTS].sort((a, b) => a.distanceKm - b.distanceKm);
const SECTIONS = BY_DISTANCE.filter((c) => !hasOwnPage(c));

const FAQS = [
  {
    q: "Is a BIPE diploma the same as a government polytechnic diploma?",
    a: "Yes. BIPE and the UP government polytechnics are all affiliated to BTE UP, so the diploma certificate is identical: same board, same legal weight for SSC JE, RRB JE and UPPCL eligibility.",
  },
  {
    q: "Do students from these districts live in the hostel?",
    a: "Most do. BIPE has an on-campus boys' hostel, and from a district more than an hour away a daily commute is not sustainable across a three-year diploma. Students live on campus and travel home on weekends.",
  },
  {
    q: "Can students from any UP district get the Post-Matric Scholarship at BIPE?",
    a: "Yes. The UP Post-Matric Scholarship is portable regardless of home district: it reimburses tuition in full for eligible SC/ST candidates and in part for OBC, Minority and EWS candidates. BIPE helps with the Samaj Kalyan portal application during admission.",
  },
  {
    q: "How do I get admission to BIPE from my district?",
    a: `Through ${ENTRANCE_EXAM}. Register on jeecup.admissions.nic.in, take the Group A entrance exam, and choose BIPE's institute code ${INSTITUTE_CODE} in counselling. There is no separate BIPE entrance test.`,
  },
  {
    q: "What is the fee at BIPE?",
    a: "BIPE's AFRC-approved tuition was ₹30,150 a year in 2026-27, the same for every branch, with no donation and no capitation.",
  },
];

const mono: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: 10,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: "var(--brand)",
};

export default function Page() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Polytechnic in Eastern UP", path: EASTERN_UP_HUB_PATH },
  ]);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="page-enter">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* 1. HERO */}
      <section className="section bipe-pad" style={{ position: "relative", overflow: "hidden", paddingTop: 72, paddingBottom: 56 }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0.05, backgroundImage: "linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px)", backgroundSize: "64px 64px", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", left: -180, top: -120, width: 460, height: 460, borderRadius: "50%", background: "color-mix(in oklab, var(--brand) 26%, transparent)", filter: "blur(120px)", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", right: -160, bottom: -160, width: 420, height: 420, borderRadius: "50%", background: "color-mix(in oklab, var(--accent) 28%, transparent)", filter: "blur(120px)", pointerEvents: "none" }} />
        <div className="container" style={{ position: "relative" }}>
          <div className="eyebrow">Eastern UP · {CATCHMENTS.length} districts · session {OPEN_SESSION}</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "26ch" }}>
            Polytechnic for eastern UP families —{" "}
            <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>
              how far BIPE is from your district.
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "62ch" }}>
            BIPE&rsquo;s six-acre campus at Phoolpur, Varanasi takes students from across eastern UP.
            Four BTE UP-affiliated diploma branches under JEECUP institute code {INSTITUTE_CODE}, an
            on-campus boys&rsquo; hostel, and AFRC-approved tuition of ₹30,150 a year in 2026-27.
            Find your district below for the distance, the route and the government-polytechnic option near you.
          </p>
          <div className="row" style={{ marginTop: 28, gap: 12, flexWrap: "wrap" }}>
            <Link href="/visit" className="btn btn-primary btn-lg">
              Book a campus visit <ArrowIcon size={16} />
            </Link>
            <Link href="/apply" className="btn btn-ghost btn-lg">
              {ENQUIRE_LABEL}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. EVERY DISTRICT AT A GLANCE */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="eyebrow">Your district → BIPE Phoolpur</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "26ch" }}>
            Distance and travel time,{" "}
            <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>
              nearest first.
            </span>
          </h2>
          <div style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16 }}>
            {BY_DISTANCE.map((c) => (
              <Link key={c.slug} href={catchmentHref(c)} className="card" style={{ padding: 22, background: "var(--paper)", textDecoration: "none", display: "block" }}>
                <div style={mono}>{c.distanceKm} km · {c.roadTime.replace(/^~/, "")}</div>
                <div className="serif" style={{ fontSize: 22, fontWeight: 500, color: "var(--ink-1)", marginTop: 6 }}>
                  {c.town}{" "}
                  <span style={{ fontSize: 14, color: "var(--ink-3)", fontStyle: "italic" }}>({c.townHindi})</span>
                </div>
                <div style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 13, lineHeight: 1.6 }}>
                  Train: {c.nearestStation}
                </div>
                <div style={{ marginTop: 10, color: "var(--brand)", fontSize: 13, fontWeight: 600 }}>
                  {hasOwnPage(c) ? `Full ${c.town} guide →` : "Route and options ↓"}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ONE SECTION PER DISTRICT WITHOUT ITS OWN PAGE */}
      {SECTIONS.map((c, i) => (
        <section
          key={c.slug}
          id={c.slug}
          className="section"
          style={{ scrollMarginTop: 96, background: i % 2 === 0 ? "var(--paper)" : "var(--paper-2)" }}
        >
          <div className="container" style={{ maxWidth: 980 }}>
            <div className="eyebrow">
              {c.town} · {c.townHindi} · {c.distanceKm} km
            </div>
            <h2 className="bipe-h2" style={{ marginTop: 14 }}>
              Polytechnic for {c.town} students
            </h2>
            <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {[
                { label: "By road", value: c.roadTime, sub: c.highways.split(",")[0] },
                { label: "By train", value: c.railTime, sub: c.nearestStation },
              ].map((s) => (
                <div key={s.label} className="card" style={{ padding: 18, background: "var(--paper)" }}>
                  <div style={mono}>{s.label}</div>
                  <div style={{ marginTop: 6, color: "var(--ink-1)", fontSize: 15, lineHeight: 1.5, fontWeight: 500 }}>{s.value}</div>
                  <div style={{ marginTop: 6, color: "var(--ink-3)", fontSize: 13, lineHeight: 1.5 }}>{s.sub}</div>
                </div>
              ))}
            </div>
            <h3 style={{ marginTop: 28, fontSize: 17, fontWeight: 600, color: "var(--ink-1)" }}>Getting to the campus</h3>
            <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 15.5, lineHeight: 1.7 }}>{c.transitNarrative}</p>
            <h3 style={{ marginTop: 22, fontSize: 17, fontWeight: 600, color: "var(--ink-1)" }}>Branches that fit {c.town}</h3>
            <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 15.5, lineHeight: 1.7 }}>{c.branchAngle}</p>
            <h3 style={{ marginTop: 22, fontSize: 17, fontWeight: 600, color: "var(--ink-1)" }}>
              The government option: {c.governmentOption.primary}
            </h3>
            <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 15.5, lineHeight: 1.7 }}>{c.governmentOption.description}</p>
            <p style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 15.5, lineHeight: 1.7 }}>
              <strong style={{ color: "var(--ink-1)" }}>When the government route is right:</strong> {c.governmentOption.whenGovernment}
            </p>
            <p style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 15.5, lineHeight: 1.7 }}>
              <strong style={{ color: "var(--ink-1)" }}>When BIPE fits better:</strong> {c.governmentOption.whenBipe}
            </p>
          </div>
        </section>
      ))}

      {/* 4. FAQ */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container" style={{ maxWidth: 980 }}>
          <div className="eyebrow">Questions families ask</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            Studying at BIPE{" "}
            <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>
              from outside Varanasi.
            </span>
          </h2>
          <div style={{ marginTop: 28, display: "grid", gap: 14 }}>
            {FAQS.map((f) => (
              <div key={f.q} className="card" style={{ padding: 22, background: "var(--paper)" }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600, color: "var(--ink-1)", lineHeight: 1.4 }}>{f.q}</h3>
                <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ink-2)", fontSize: 15, lineHeight: 1.7 }}>{f.a}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 22, color: "var(--ink-2)", fontSize: 15, lineHeight: 1.7 }}>
            Comparing options? Read{" "}
            <Link href="/private-vs-government-polytechnic" style={{ color: "var(--brand)" }}>private vs government polytechnic</Link>,{" "}
            <Link href="/government-polytechnic-in-eastern-up" style={{ color: "var(--brand)" }}>government polytechnics in eastern UP</Link>{" "}
            and{" "}
            <Link href="/hostel" style={{ color: "var(--brand)" }}>BIPE&rsquo;s hostel</Link>.
          </p>
        </div>
      </section>

      {/* 5. CTA */}
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container" style={{ maxWidth: 980 }}>
          <div className="card" style={{ padding: "36px 32px", background: "var(--ink)", color: "var(--paper)", borderRadius: 24 }}>
            <div className="eyebrow" style={{ color: "var(--accent)" }}>{ENTRANCE_EXAM} · code {INSTITUTE_CODE}</div>
            <h2 className="bipe-h2" style={{ marginTop: 12, color: "var(--paper)" }}>
              Coming from another district? Talk to us before you travel.
            </h2>
            <p style={{ marginTop: 14, color: "color-mix(in oklab, var(--paper) 78%, transparent)", fontSize: 15.5, lineHeight: 1.7, maxWidth: "60ch" }}>
              Tell us where you are travelling from and we will share the campus pin and the easiest route, and
              answer questions on branches, hostel and scholarships in Hindi or English.
            </p>
            <div className="row" style={{ marginTop: 24, gap: 12, flexWrap: "wrap" }}>
              <Link href="/apply" className="btn btn-lg" style={{ background: "var(--accent)", color: "var(--ink)" }}>
                {ENQUIRE_LABEL} <ArrowIcon size={16} />
              </Link>
              <a href={DATA.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-wa">
                <WhatsAppIcon /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
