import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { metadataFor } from "@/lib/seo";
import { ArrowIcon, WhatsAppIcon } from "@/components/shell/Icons";
import { Counter } from "@/components/ui/Counter";
import {
  FACULTY,
  FACULTY_BY_DEPT,
  DEPT_LABELS,
  type Faculty,
  type Department,
} from "@/lib/faculty";
import { DATA } from "@/lib/data";
import { SITE_URL } from "@/lib/routes";
import Image from "next/image";
import { FacultyCards, OfficeStaffTiles } from "./FacultyRoster";
import { FacultyJsonLd } from "./FacultyJsonLd";
import "./faculty.css";

export async function generateMetadata(): Promise<Metadata> { return metadataFor("faculty"); }

// The CollectionPage + ItemList<Person> JSON-LD is built in ./FacultyJsonLd.

// The four teaching departments that get a section of their own below.
const DEPT_ORDER: Department[] = [
  "Electrical",
  "Civil",
  "Mechanical",
  "Computer Science",
];

const DEPT_BLOCKS = new Set<Department>(DEPT_ORDER);

/**
 * Academic faculty whose department has no block of its own above.
 *
 * Nobody is dropped from the roster: every name, designation and
 * qualification in lib/faculty.ts still renders on this page — these
 * cards are simply grouped under a plain heading instead of a
 * department one. Leadership and office staff have their own sections
 * elsewhere on the page, so they are excluded here.
 */
const OTHER_ACADEMIC = FACULTY.filter(
  (f) =>
    !f.isHOD &&
    !f.isLeadership &&
    f.department !== "Leadership" &&
    f.department !== "Office" &&
    !DEPT_BLOCKS.has(f.department),
);

const PRINCIPAL = FACULTY.find((f) => f.designation === "Principal");
const OFFICERS = FACULTY.filter((f) => f.isLeadership && f.designation !== "Principal");
const HODS = FACULTY.filter((f) => f.isHOD);

const TOTAL_FACULTY = FACULTY.length;
const TOTAL_PUBLICATIONS = FACULTY.reduce((s, f) => s + (f.publications ?? 0), 0);

const ids = (list: Faculty[]) => list.map((f) => f.id);

// =====================================================================
// Page
//
// Portrait cards and office-staff tiles are rendered by ./FacultyRoster, a
// client component that receives only ids (see the note there); the grid
// containers around them stay here.
// =====================================================================
export default function Page() {
  return (
    <div className="page-enter fx-page">
      {/* CollectionPage + ItemList<Person> JSON-LD — see ./FacultyJsonLd.
          Inlined as a <script> so Google's structured-data parser indexes
          every faculty member as a connected Person node worksFor →
          CollegeOrUniversity (BIPE). */}
      <FacultyJsonLd siteUrl={SITE_URL} />

      {/* ============================================================ */}
      {/* 1. EDITORIAL HERO                                            */}
      {/* ============================================================ */}
      <section className="section bipe-pad fx-hero">
        <div aria-hidden="true" className="fx-hero-grid" />
        <div aria-hidden="true" className="fx-hero-blob1" />
        <div aria-hidden="true" className="fx-hero-blob2" />

        <div className="container fx-rel">
          <div className="eyebrow">Faculty · {DATA.contact.aicte}</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "22ch" }}>
            The teachers,{" "}
            <span className="serif fx-em">
              in their own names.
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "62ch" }}>
            A diploma is the product of who teaches it. Below — every academic
            faculty member at BIPE, with their qualifications, experience and
            published work. No anonymous &ldquo;40 faculty&rdquo; counts; we name them.
          </p>
          {/* gridTemplateColumns stays inline (safety-net selector). */}
          <div className="bipe-stats fx-stats" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            {[
              { num: TOTAL_FACULTY, lbl: "academic faculty", sub: "Named on this page" },
              { num: DEPT_ORDER.length, lbl: "departments", sub: "BTEUP-affiliated" },
              { num: TOTAL_PUBLICATIONS, lbl: "papers published", sub: "Journals + conferences" },
              // Derived, not hardcoded, so the headline and the roster
              // stay in step if a head is ever added or moved.
              { num: HODS.length, lbl: "department heads", sub: "One per department" },
            ].map((s) => (
              <div key={s.lbl}>
                {/* fontSize clamp(40px…) stays inline (safety-net selector). */}
                <div className="serif fx-stat-num" style={{ fontSize: "clamp(40px, 4.4vw, 60px)" }}>
                  <Counter to={String(s.num)} />
                </div>
                <div className="fx-stat-lbl">
                  {s.lbl}
                </div>
                <div className="fx-stat-sub">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. PRINCIPAL — featured split                                */}
      {/* ============================================================ */}
      {PRINCIPAL && (
        <section className="section bipe-pad fx-pr-sec">
          <div className="container">
            {/* gridTemplateColumns + gap:48 stay inline (safety-net selectors). */}
            <div
              className="bipe-split fx-pr-split"
              style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.05fr)", gap: 48 }}
            >
              {/* Portrait — minHeight stays inline (safety-net selector). */}
              <div className="fx-pr-photo" style={{ minHeight: 420 }}>
                {PRINCIPAL.photo && (
                  <Image
                    src={PRINCIPAL.photo}
                    alt={PRINCIPAL.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    style={{ objectFit: "cover", objectPosition: "center top" }}
                    priority
                  />
                )}
                <span className="fx-pr-chip">
                  Principal
                </span>
              </div>

              {/* Editorial bio — padding stays inline (safety-net selectors). */}
              <div className="bipe-pad-box fx-pr-bio" style={{ padding: "44px 44px 44px 8px" }}>
                <div>
                  <div className="eyebrow">Office of the Principal</div>
                  <h2 className="bipe-h2 fx-pr-name">
                    {PRINCIPAL.name}
                  </h2>
                  <div className="fx-pr-exp">
                    {PRINCIPAL.experience}
                  </div>
                </div>

                <ul className="fx-pr-quals">
                  {PRINCIPAL.qualifications.map((q, i) => (
                    // gridTemplateColumns stays inline (safety-net selector).
                    <li key={i} className="fx-pr-qual" style={{ gridTemplateColumns: "auto 1fr" }}>
                      <span className="serif fx-pr-n">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>

                {PRINCIPAL.highlight && (
                  <p className="serif fx-pr-hl">
                    {PRINCIPAL.highlight}
                  </p>
                )}

                <div className="fx-pr-tags">
                  {PRINCIPAL.publications && (
                    <span className="fx-pr-pubs">
                      {PRINCIPAL.publications} papers published
                    </span>
                  )}
                  {(PRINCIPAL.certifications ?? []).map((c) => (
                    <span key={c} className="fx-pr-cert">
                      {c}
                    </span>
                  ))}
                </div>

                <Link
                  href="/principal"
                  className="btn btn-ghost fx-pr-more"
                >
                  Read principal&rsquo;s message <ArrowIcon size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 3. OFFICERS — Admin & Welfare                                */}
      {/* ============================================================ */}
      {OFFICERS.length > 0 && (
        <section className="section" style={{ paddingTop: 32 }}>
          <div className="container">
            <div className="fx-head fx-head-officers">
              <div>
                <div className="eyebrow">Student services</div>
                <h2 className="bipe-h2" style={{ marginTop: 12, maxWidth: "20ch" }}>
                  Two offices,{" "}
                  <span className="serif fx-em">
                    one phone number.
                  </span>
                </h2>
              </div>
              {/* textAlign stays inline (safety-net selector). */}
              <p className="fx-head-note" style={{ textAlign: "right" }}>
                Admissions, training &amp; placements, and student welfare —
                each with a name, a face, and a working phone number.
              </p>
            </div>
            <div className="fx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 460px))", gap: 18 }}>
              <FacultyCards ids={ids(OFFICERS)} aspect="5 / 4" size={400} />
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 4. HEADS OF DEPARTMENT                                       */}
      {/* ============================================================ */}
      <section className="section fx-dark">
        <div aria-hidden="true" className="fx-hod-lines" />
        <div aria-hidden="true" className="fx-hod-blob" />
        <div className="container fx-rel">
          <div className="fx-head fx-head-dark">
            <div>
              <div className="eyebrow fx-c-accent">
                / Heads of department
              </div>
              <h2 className="bipe-h2 fx-hod-h2">
                Four HODs.{" "}
                <span className="serif fx-em-accent">
                  Named, and reachable.
                </span>
              </h2>
            </div>
            {/* textAlign stays inline (safety-net selector). */}
            <p className="fx-head-note" style={{ textAlign: "right" }}>
              Curriculum, mentorship, and recruiter relationships sit with these four. Their door is open Mon&ndash;Sat.
            </p>
          </div>
          {/* gridTemplateColumns stays inline (safety-net selector). */}
          <div className="bipe-hod-grid fx-hod-row" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
            <FacultyCards ids={ids(HODS)} dark size={280} />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. DEPARTMENT-WISE FACULTY                                   */}
      {/* ============================================================ */}
      {DEPT_ORDER.map((dept, i) => {
        const list = (FACULTY_BY_DEPT[dept] || []).filter((f) => !f.isHOD);
        if (list.length === 0) return null;
        const isOdd = i % 2 === 1;
        return (
          <section
            key={dept}
            className={isOdd ? "section fx-bg-paper2" : "section fx-bg-paper"}
          >
            <div className="container">
              <div className="fx-head">
                <div>
                  <div className="eyebrow fx-kicker">
                    / Department / 0{i + 1}
                  </div>
                  <h2 className="bipe-h2 fx-h2">
                    {DEPT_LABELS[dept]}
                  </h2>
                </div>
                <div className="fx-count">
                  {list.length} member{list.length === 1 ? "" : "s"} ·{" "}
                  <Link href="/courses" className="fx-count-link">
                    branch page →
                  </Link>
                </div>
              </div>
              <div className="fx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 360px))" }}>
                <FacultyCards ids={ids(list)} size={320} />
              </div>
            </div>
          </section>
        );
      })}

      {/* ============================================================ */}
      {/* 5b. REMAINING ACADEMIC FACULTY                                */}
      {/*     Same card, same detail — grouped under a plain heading    */}
      {/*     rather than a department one.                             */}
      {/* ============================================================ */}
      {OTHER_ACADEMIC.length > 0 && (
        <section
          className={DEPT_ORDER.length % 2 === 1 ? "section fx-bg-paper2" : "section fx-bg-paper"}
        >
          <div className="container">
            <div className="fx-head">
              <div>
                <div className="eyebrow fx-kicker">
                  / Faculty /
                </div>
                <h2 className="bipe-h2 fx-h2">
                  Also teaching at BIPE
                </h2>
              </div>
              <div className="fx-count">
                {OTHER_ACADEMIC.length} member{OTHER_ACADEMIC.length === 1 ? "" : "s"}
              </div>
            </div>
            <div className="fx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 360px))" }}>
              <FacultyCards ids={ids(OTHER_ACADEMIC)} size={320} />
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 6. RESEARCH HIGHLIGHTS                                       */}
      {/* ============================================================ */}
      <section className="section fx-dark">
        <div aria-hidden="true" className="fx-res-glow" />
        <div className="container" style={{ position: "relative", textAlign: "center" }}>
          <div className="eyebrow fx-c-accent">
            / Faculty research
          </div>
          {/* fontSize clamp(28px…) stays inline (safety-net selector). */}
          <p className="serif fx-res-big" style={{ fontSize: "clamp(28px, 3.6vw, 48px)" }}>
            <Counter to={String(TOTAL_PUBLICATIONS)} /> peer-reviewed papers across power systems, photovoltaics, mechanical CAD,{" "}
            <span className="fx-c-accent">energy management</span> and welding optimisation.
          </p>
          <p className="fx-res-sub">
            Diploma teaching at BIPE is anchored by faculty who actively publish — from journal papers on virtual synchronous machines and EV-grid integration to conference work on dye-sensitised solar cells and ZnO nanostructures.
          </p>
          <div style={{ marginTop: 28, display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
            <Link
              href="/teaching"
              className="btn"
              style={{ background: "var(--paper)", color: "var(--ink)" }}
            >
              Outcome-based teaching <ArrowIcon size={14} />
            </Link>
            <Link
              href="/approvals"
              className="btn btn-ghost"
              style={{
                color: "var(--paper)",
                borderColor: "color-mix(in oklab, var(--paper) 28%, transparent)",
              }}
            >
              Annexure-18 disclosure
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. OFFICE STAFF — minimal compact list                       */}
      {/* ============================================================ */}
      <section className="section fx-bg-paper2">
        <div className="container">
          <div
            style={{
              marginBottom: 28,
              paddingBottom: 18,
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div className="eyebrow">Office staff</div>
            <h2 className="bipe-h3" style={{ marginTop: 12, maxWidth: "30ch" }}>
              Records, fees, library, day-to-day operations.
            </h2>
          </div>
          <div className="fx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 320px))", gap: 12 }}>
            <OfficeStaffTiles />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. CTA                                                       */}
      {/* ============================================================ */}
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          {/* padding, gridTemplateColumns and gap stay inline (safety-net
              selectors: padding:44px…, 1.4fr 1fr, gap:36px). */}
          <div
            className="bipe-split bipe-pad-box fx-cta-box"
            style={{ padding: "44px 40px", gridTemplateColumns: "1.4fr 1fr", gap: 36 }}
          >
            <div aria-hidden="true" className="fx-cta-glow" />
            <div className="fx-rel">
              <div className="eyebrow">Talk to a teacher</div>
              <h3 className="bipe-h3" style={{ marginTop: 12, maxWidth: "22ch" }}>
                Pick a branch you&rsquo;re considering — we&rsquo;ll connect you with the lecturer who runs that lab.
              </h3>
              <p
                style={{
                  color: "var(--ink-2)",
                  fontSize: 14,
                  marginTop: 12,
                  maxWidth: "58ch",
                  lineHeight: 1.6,
                }}
              >
                Most parents reach out before counselling to talk to the actual faculty teaching the branch. We respond within 24 hours, in English or Hindi.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, position: "relative" }}>
              <Link href="/visit" className="btn btn-primary">
                Book a campus visit <ArrowIcon size={14} />
              </Link>
              <a
                href={DATA.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa"
                style={{ justifyContent: "center" }}
              >
                <WhatsAppIcon /> WhatsApp admissions
              </a>
              <a
                href={`tel:${DATA.contact.phone}`}
                className="btn btn-ghost"
                style={{ justifyContent: "center" }}
              >
                Call {DATA.contact.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
