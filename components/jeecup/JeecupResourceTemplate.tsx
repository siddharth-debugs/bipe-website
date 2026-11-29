import Link from "next/link";
import React from "react";
import { breadcrumbJsonLd } from "@/lib/seo";
import { ArrowIcon, WhatsAppIcon } from "@/components/shell/Icons";
import type { JeecupResource } from "@/lib/jeecup-resources";
import { otherJeecupResources } from "@/lib/jeecup-resources";

/** The JEECUP cycle a resource page describes unless its data sets
 *  cycleLabel (only past-cycle records do, e.g. the 2026 Round 4 page).
 *  Roll this forward when the next cycle becomes the one visitors plan for. */
const DEFAULT_CYCLE_LABEL = "JEECUP 2027";

/**
 * Shared template for every /jeecup-* procedural-resource route.
 *
 * Each page imports this component, passes its own JeecupResource
 * data object (from lib/jeecup-resources.ts) and renders ~1,200-1,500
 * words of structured content + FAQPage JSON-LD + BreadcrumbList
 * JSON-LD + internal links to the other five JEECUP resource pages.
 *
 * The visual / structural pattern is intentionally consistent with
 * CatchmentTemplate.tsx — same hero blur tokens, same eyebrow + serif
 * accent, same card style. A visitor who lands on multiple BIPE deep
 * pages recognises the brand voice.
 *
 * Sections:
 *   1. Hero (eyebrow + headline w/ italic serif accent + lead + CTAs)
 *   2. Quick-stats grid (3-4 cards)
 *   3. Process steps (5-8 numbered cards · serif italic numbers)
 *   4. Optional checklist block (bullet list)
 *   5. Optional contacts block (label/value pairs, with hrefs)
 *   6. FAQ section (FAQPage JSON-LD baked in)
 *   7. Other JEECUP resources cross-link grid
 *   8. CTA block (apply / visit / WhatsApp)
 */
export default function JeecupResourceTemplate({
  data,
}: {
  data: JeecupResource;
}) {
  const others = otherJeecupResources(data.slug);

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "JEECUP", path: "/jeecup" },
    { name: data.shortTitle, path: `/${data.slug}` },
  ]);

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  /**
   * HowTo schema · added Phase 5 (May 2026).
   *
   * Google's visible HowTo rich-result was largely phased out in
   * 2023-2024 — but the schema still carries weight for:
   *   - Voice search · Google Assistant Hindi voice queries extract
   *     step-by-step answers from HowTo-tagged pages
   *   - Semantic page-structure signal · helps Google understand
   *     the page is a procedural guide
   *   - Bing / Yandex / other search engines (still show rich step
   *     results in some markets)
   *   - Future re-introduction of HowTo rich results (Google has
   *     hinted at bringing them back in regional pilots)
   *
   * Generated from data.steps which every JeecupResource has by
   * the interface contract. Pages that are more reference-shaped
   * than procedural (eligibility, exam pattern, syllabus) still
   * carry valid HowTo schema because their "steps" are named
   * sequential sections — Google's spec accepts this broader
   * interpretation.
   */
  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: data.shortTitle,
    description: data.lead,
    step: data.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      text: s.body,
    })),
  };

  return (
    <div className="page-enter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToLd) }}
      />

      {/* ====================================================================== */}
      {/* 1. HERO                                                                 */}
      {/* ====================================================================== */}
      <section
        className="section bipe-pad"
        style={{
          position: "relative",
          overflow: "hidden",
          paddingTop: 72,
          paddingBottom: 56,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.05,
            backgroundImage:
              "linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -180,
            top: -120,
            width: 460,
            height: 460,
            borderRadius: "50%",
            background: "color-mix(in oklab, var(--brand) 26%, transparent)",
            filter: "blur(120px)",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -160,
            bottom: -160,
            width: 420,
            height: 420,
            borderRadius: "50%",
            background: "color-mix(in oklab, var(--accent) 28%, transparent)",
            filter: "blur(120px)",
            pointerEvents: "none",
          }}
        />

        <div className="container" style={{ position: "relative" }}>
          {data.heroAlert ? (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
                padding: "16px 20px",
                marginBottom: 28,
                borderRadius: 16,
                background: "var(--ink)",
                color: "var(--paper)",
                border: "1px solid color-mix(in oklab, var(--accent) 55%, transparent)",
              }}
            >
              <span className="row" style={{ alignItems: "center", gap: 8, flexShrink: 0 }}>
                <span className="live-dot" />
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "var(--accent)",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {data.heroAlert.badge}
                </span>
              </span>
              <span style={{ flex: 1, minWidth: 220, fontSize: 14.5, lineHeight: 1.5 }}>
                {data.heroAlert.text}
              </span>
              <span className="row" style={{ gap: 10, flexWrap: "wrap" }}>
                <a
                  href={data.heroAlert.primary.href}
                  target={data.heroAlert.primary.href.startsWith("http") ? "_blank" : undefined}
                  rel={data.heroAlert.primary.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="btn btn-primary btn-sm"
                  style={{ whiteSpace: "nowrap" }}
                >
                  {data.heroAlert.primary.label}
                </a>
                {data.heroAlert.secondary ? (
                  <Link
                    href={data.heroAlert.secondary.href}
                    className="btn btn-sm"
                    style={{
                      background: "color-mix(in oklab, var(--paper) 16%, transparent)",
                      color: "var(--paper)",
                      border: "1px solid color-mix(in oklab, var(--paper) 30%, transparent)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {data.heroAlert.secondary.label}
                  </Link>
                ) : null}
              </span>
            </div>
          ) : null}
          <div className="eyebrow">{data.eyebrow}</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "26ch" }}>
            {data.headline}{" "}
            <span
              className="serif"
              style={{
                color: "var(--brand)",
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              {data.headlineAccent}
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "64ch" }}>
            {data.lead}
          </p>
          <div
            className="row"
            style={{ marginTop: 28, gap: 12, flexWrap: "wrap" }}
          >
            <Link href="/apply" className="btn btn-primary btn-lg">
              Start application <ArrowIcon size={16} />
            </Link>
            <Link href="/jeecup" className="btn btn-ghost btn-lg">
              Back to JEECUP hub
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 2. QUICK STATS                                                          */}
      {/* ====================================================================== */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="eyebrow">
            At a glance · {data.cycleLabel ?? DEFAULT_CYCLE_LABEL} cycle
          </div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "26ch" }}>
            The{" "}
            <span
              className="serif"
              style={{
                color: "var(--brand)",
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              key numbers
            </span>{" "}
            you need.
          </h2>
          <div
            style={{
              marginTop: 32,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            {data.quickStats.map((s) => (
              <article
                key={s.label}
                className="card"
                style={{ padding: 22, background: "var(--paper)" }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "var(--brand)",
                  }}
                >
                  {s.label}
                </div>
                <div
                  className="serif"
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    color: "var(--ink-1)",
                    marginTop: 8,
                    lineHeight: 1.25,
                  }}
                >
                  {s.value}
                </div>
                {s.sub ? (
                  <div
                    style={{
                      marginTop: 8,
                      color: "var(--ink-3)",
                      fontSize: 13,
                      lineHeight: 1.5,
                    }}
                  >
                    {s.sub}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 2b. DATA TABLES (optional) — rank bands, real cutoffs, etc.             */}
      {/* ====================================================================== */}
      {data.tables?.length ? (
        <section className="section">
          <div className="container">
            {data.tables.map((t, ti) => (
              <div key={t.heading} style={{ marginTop: ti === 0 ? 0 : 52 }}>
                <div className="eyebrow">{t.eyebrow}</div>
                <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
                  {t.heading.split(" ").slice(0, -2).join(" ")}{" "}
                  <span
                    className="serif"
                    style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}
                  >
                    {t.heading.split(" ").slice(-2).join(" ")}
                  </span>
                </h2>
                {t.intro ? (
                  <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "74ch", lineHeight: 1.7 }}>
                    {t.intro}
                  </p>
                ) : null}
                <div
                  style={{
                    marginTop: 24,
                    overflowX: "auto",
                    border: "1px solid var(--line)",
                    borderRadius: 14,
                  }}
                >
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: 14.5,
                    }}
                  >
                    <thead>
                      <tr>
                        {t.columns.map((c) => (
                          <th
                            key={c}
                            style={{
                              textAlign: "left",
                              padding: "13px 18px",
                              background: "var(--paper-2)",
                              color: "var(--ink-1)",
                              fontWeight: 600,
                              borderBottom: "1px solid var(--line)",
                            }}
                          >
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              style={{
                                padding: "13px 18px",
                                borderBottom:
                                  ri === t.rows.length - 1 ? "none" : "1px solid var(--line)",
                                color: ci === 0 ? "var(--ink-1)" : "var(--ink-2)",
                                fontWeight: ci === 0 ? 600 : 400,
                                lineHeight: 1.5,
                                verticalAlign: "top",
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {t.note || t.noteLink ? (
                  <p
                    style={{
                      marginTop: 14,
                      color: "var(--ink-3)",
                      fontSize: 13,
                      lineHeight: 1.6,
                      maxWidth: "74ch",
                    }}
                  >
                    {t.note}
                    {t.note && t.noteLink ? " " : ""}
                    {t.noteLink ? (
                      <Link
                        href={t.noteLink.href}
                        style={{
                          color: "var(--brand)",
                          fontWeight: 600,
                          textDecoration: "none",
                          borderBottom: "1px solid var(--brand)",
                        }}
                      >
                        {t.noteLink.label} →
                      </Link>
                    ) : null}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* ====================================================================== */}
      {/* 3. PROCESS STEPS                                                        */}
      {/* ====================================================================== */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">The step-by-step process</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
            From start to finish —{" "}
            <span
              className="serif"
              style={{
                color: "var(--brand)",
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              in order.
            </span>
          </h2>
          <p style={{ marginTop: 18, color: "var(--ink-2)", maxWidth: "64ch" }}>
            Follow these steps in sequence. Skipping ahead is the most common
            cause of dropped applications and missed deadlines.
          </p>
          <div style={{ marginTop: 36, display: "grid", gap: 22 }}>
            {data.steps.map((s) => (
              <article
                key={s.n}
                className="card"
                style={{
                  padding: 28,
                  display: "grid",
                  gridTemplateColumns: "auto 1fr",
                  gap: 24,
                  alignItems: "start",
                }}
              >
                <div
                  className="serif"
                  style={{
                    fontStyle: "italic",
                    fontWeight: 400,
                    fontSize: 44,
                    color: "var(--brand)",
                    lineHeight: 0.9,
                    minWidth: 52,
                  }}
                >
                  {s.n}
                </div>
                <div>
                  <h3 className="bipe-h3" style={{ fontSize: 20, lineHeight: 1.3 }}>
                    {s.title}
                  </h3>
                  <p
                    style={{
                      marginTop: 12,
                      color: "var(--ink-2)",
                      fontSize: 15,
                      lineHeight: 1.7,
                    }}
                  >
                    {s.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 4. CHECKLIST (optional)                                                 */}
      {/* ====================================================================== */}
      {data.checklist ? (
        <section className="section" style={{ background: "var(--paper-2)" }}>
          <div className="container">
            <div className="eyebrow">{data.checklist.eyebrow}</div>
            <h2
              className="bipe-h1"
              style={{ marginTop: 14, maxWidth: "30ch" }}
            >
              {data.checklist.heading.split(" ").slice(0, -2).join(" ")}{" "}
              <span
                className="serif"
                style={{
                  color: "var(--brand)",
                  fontStyle: "italic",
                  fontWeight: 400,
                }}
              >
                {data.checklist.heading.split(" ").slice(-2).join(" ")}
              </span>
            </h2>
            {data.checklist.intro ? (
              <p
                style={{
                  marginTop: 18,
                  color: "var(--ink-2)",
                  maxWidth: "70ch",
                  lineHeight: 1.7,
                }}
              >
                {data.checklist.intro}
              </p>
            ) : null}
            <ul
              style={{
                marginTop: 28,
                display: "grid",
                gap: 12,
                maxWidth: "78ch",
                listStyle: "none",
                padding: 0,
              }}
            >
              {data.checklist.items.map((item) => (
                <li
                  key={item}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: 14,
                    padding: "14px 18px",
                    background: "var(--paper)",
                    border: "1px solid var(--line)",
                    borderRadius: 12,
                    alignItems: "start",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: "inline-block",
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      border: "1.5px solid var(--brand)",
                      marginTop: 2,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      color: "var(--ink-2)",
                      fontSize: 14.5,
                      lineHeight: 1.6,
                    }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ====================================================================== */}
      {/* 5. CONTACTS (optional)                                                  */}
      {/* ====================================================================== */}
      {data.contacts ? (
        <section className="section">
          <div className="container">
            <div className="eyebrow">{data.contacts.eyebrow}</div>
            <h2
              className="bipe-h1"
              style={{ marginTop: 14, maxWidth: "30ch" }}
            >
              {data.contacts.heading.split(" ").slice(0, -1).join(" ")}{" "}
              <span
                className="serif"
                style={{
                  color: "var(--brand)",
                  fontStyle: "italic",
                  fontWeight: 400,
                }}
              >
                {data.contacts.heading.split(" ").slice(-1).join(" ")}
              </span>
            </h2>
            <div
              style={{
                marginTop: 28,
                display: "grid",
                gap: 12,
                maxWidth: "78ch",
              }}
            >
              {data.contacts.items.map((item) => (
                <article
                  key={item.label}
                  className="card"
                  style={{
                    padding: "20px 24px",
                    background: "var(--paper)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "var(--brand)",
                      marginBottom: 6,
                    }}
                  >
                    {item.label}
                  </div>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={
                        item.href.startsWith("http") ? "_blank" : undefined
                      }
                      rel={
                        item.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      style={{
                        color: "var(--ink-1)",
                        fontSize: 15,
                        lineHeight: 1.6,
                        textDecoration: "none",
                        borderBottom: "1px dashed var(--brand)",
                      }}
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span
                      style={{
                        color: "var(--ink-2)",
                        fontSize: 15,
                        lineHeight: 1.6,
                      }}
                    >
                      {item.value}
                    </span>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ====================================================================== */}
      {/* 6. FAQ                                                                  */}
      {/* ====================================================================== */}
      <section
        className="section"
        style={{ background: data.contacts ? "var(--paper-2)" : "var(--paper)" }}
      >
        <div className="container">
          <div className="eyebrow">Frequently asked</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            What candidates ask{" "}
            <span
              className="serif"
              style={{
                color: "var(--brand)",
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              about this step.
            </span>
          </h2>
          <div
            style={{ marginTop: 28, display: "grid", gap: 14, maxWidth: "78ch" }}
          >
            {data.faqs.map((f, i) => (
              <article
                key={i}
                className="card"
                style={{ padding: "22px 26px", background: "var(--paper)" }}
              >
                <h3
                  className="bipe-h3"
                  style={{
                    fontSize: 17,
                    lineHeight: 1.35,
                    color: "var(--ink-1)",
                  }}
                >
                  {f.q}
                </h3>
                <p
                  style={{
                    marginTop: 10,
                    color: "var(--ink-2)",
                    fontSize: 14,
                    lineHeight: 1.7,
                  }}
                >
                  {f.a}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 7. OTHER JEECUP RESOURCES                                               */}
      {/* ====================================================================== */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">Other {DEFAULT_CYCLE_LABEL} resources</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
            The rest of the{" "}
            <span
              className="serif"
              style={{
                color: "var(--brand)",
                fontStyle: "italic",
                fontWeight: 400,
              }}
            >
              admission journey.
            </span>
          </h2>
          <div
            style={{
              marginTop: 28,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 16,
            }}
          >
            {others.map((r) => (
              <Link
                key={r.slug}
                href={`/${r.slug}`}
                className="card"
                style={{
                  padding: 22,
                  background: "var(--paper)",
                  textDecoration: "none",
                  display: "block",
                  transition: "transform 120ms ease",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "var(--brand)",
                  }}
                >
                  {r.cycleLabel ?? DEFAULT_CYCLE_LABEL}
                </div>
                <div
                  className="serif"
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    color: "var(--ink-1)",
                    marginTop: 6,
                    lineHeight: 1.3,
                  }}
                >
                  {r.shortTitle}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    color: "var(--ink-2)",
                    fontSize: 13,
                    lineHeight: 1.6,
                  }}
                >
                  Read the guide →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 8. CTA                                                                  */}
      {/* ====================================================================== */}
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container">
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 28,
              border: "1px solid var(--line)",
              background: "var(--white)",
              padding: "48px 48px",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: -160,
                top: -120,
                width: 360,
                height: 360,
                borderRadius: "50%",
                background: "color-mix(in oklab, var(--brand) 22%, transparent)",
                filter: "blur(110px)",
                pointerEvents: "none",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                right: -120,
                bottom: -120,
                width: 320,
                height: 320,
                borderRadius: "50%",
                background:
                  "color-mix(in oklab, var(--accent) 32%, transparent)",
                filter: "blur(110px)",
                pointerEvents: "none",
              }}
            />
            <div
              className="bipe-split"
              style={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr",
                gap: 48,
                alignItems: "center",
              }}
            >
              <div>
                <div className="eyebrow">{data.ctaTitle}</div>
                <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "22ch" }}>
                  Talk to{" "}
                  <span
                    className="serif"
                    style={{
                      color: "var(--brand)",
                      fontStyle: "italic",
                      fontWeight: 400,
                    }}
                  >
                    BIPE admissions.
                  </span>
                </h2>
                <p
                  style={{
                    marginTop: 16,
                    color: "var(--ink-2)",
                    fontSize: 16,
                    lineHeight: 1.6,
                    maxWidth: "46ch",
                  }}
                >
                  {data.ctaBody}
                </p>
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                <Link
                  href="/apply"
                  className="btn btn-primary btn-lg"
                  style={{ justifyContent: "space-between" }}
                >
                  Start application <ArrowIcon size={16} />
                </Link>
                <a
                  href={`https://wa.me/917310077788?text=Hi%20BIPE%20%E2%80%94%20I%20have%20a%20${encodeURIComponent(
                    DEFAULT_CYCLE_LABEL
                  )}%20question%20about%20${encodeURIComponent(
                    data.shortTitle
                  )}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-lg"
                  style={{
                    background: "var(--accent)",
                    color: "var(--ink)",
                    justifyContent: "space-between",
                  }}
                >
                  WhatsApp admissions <WhatsAppIcon />
                </a>
                <Link
                  href="/visit"
                  className="btn btn-ghost btn-lg"
                  style={{ justifyContent: "space-between" }}
                >
                  Book a campus visit <ArrowIcon size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
