import Link from "next/link";
import React from "react";
import { ArrowIcon, WhatsAppIcon } from "@/components/shell/Icons";
import { DATA } from "@/lib/data";
import { ROUTES, SITE_URL } from "@/lib/routes";
import type { HiBlock, HindiPageData } from "@/lib/hindiPages";

/**
 * Shared template for the Hindi pages under /hi (Dec 2026).
 *
 * Same visual language as components/jeecup/JeecupResourceTemplate.tsx
 * (hero blur tokens, eyebrow + accent headline, cards), adjusted for
 * Devanagari in globals.css under `.hi-page`: no negative letter-spacing
 * (it breaks conjuncts), taller line-height (matras sit above and below
 * the line) and no italic serif accent (Instrument Serif has no
 * Devanagari, so the browser would slant a fallback font).
 *
 * Content lives in lib/hindiPages.ts; every number there is read from
 * its source module, so this file holds layout only.
 */

const accentStyle: React.CSSProperties = { color: "var(--brand)" };

function isExternal(href: string) {
  return /^(https?:|tel:|mailto:)/.test(href);
}

function SmartLink({ href, className, style, children }: { href: string; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  if (isExternal(href)) {
    const blank = href.startsWith("http");
    return (
      <a href={href} className={className} style={style} target={blank ? "_blank" : undefined} rel={blank ? "noopener noreferrer" : undefined}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} style={style}>
      {children}
    </Link>
  );
}

function SectionHead({ eyebrow, title, accent, intro }: { eyebrow?: string; title: string; accent?: string; intro?: string }) {
  return (
    <>
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2 className="bipe-h2" style={{ marginTop: eyebrow ? 12 : 0, maxWidth: "30ch" }}>
        {title}
        {accent ? <> <span style={accentStyle}>{accent}</span></> : null}
      </h2>
      {intro ? (
        <p style={{ marginTop: 14, color: "var(--ink-2)", fontSize: 16.5, maxWidth: "70ch" }}>{intro}</p>
      ) : null}
    </>
  );
}

function Block({ block, alt }: { block: HiBlock; alt: boolean }) {
  const bg = alt ? "var(--paper-2)" : "var(--paper)";
  const cardBg = alt ? "var(--paper)" : "var(--white)";
  return (
    <section className="section" style={{ background: bg }}>
      <div className="container">
        <SectionHead eyebrow={block.eyebrow} title={block.title} accent={block.accent} intro={block.intro} />

        {block.kind === "text" ? (
          <div style={{ marginTop: 22, maxWidth: "72ch", display: "grid", gap: 14 }}>
            {block.paras.map((p, i) => (
              <p key={i} style={{ color: "var(--ink-2)", fontSize: 16.5 }}>{p}</p>
            ))}
            {block.bullets ? (
              <ul style={{ margin: 0, paddingLeft: 22, color: "var(--ink-2)", fontSize: 16.5, display: "grid", gap: 8 }}>
                {block.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            ) : null}
          </div>
        ) : null}

        {block.kind === "steps" ? (
          <ol style={{ listStyle: "none", padding: 0, margin: "28px 0 0", display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {block.steps.map((s, i) => (
              <li key={i} className="card" style={{ padding: 22, background: cardBg }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--brand)" }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="bipe-h3" style={{ marginTop: 8, fontSize: 19 }}>{s.title}</h3>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 15 }}>{s.body}</p>
              </li>
            ))}
          </ol>
        ) : null}

        {block.kind === "cards" ? (
          <div style={{ marginTop: 28, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            {block.cards.map((c, i) => (
              <article key={i} className="card" style={{ padding: 22, background: cardBg, display: "flex", flexDirection: "column", gap: 8 }}>
                {c.meta ? (
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--brand)" }}>{c.meta}</div>
                ) : null}
                <h3 className="bipe-h3" style={{ fontSize: 19 }}>{c.title}</h3>
                <p style={{ color: "var(--ink-2)", fontSize: 15, flex: 1 }}>{c.body}</p>
                {c.link ? (
                  <SmartLink href={c.link.href} style={{ color: "var(--brand)", fontWeight: 600, fontSize: 15, display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {c.link.label} <ArrowIcon size={14} />
                  </SmartLink>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}

        {block.kind === "table" ? (
          <div style={{ marginTop: 24, overflowX: "auto" }}>
            {/* Wide tables (the Varanasi college list, 5 columns) keep a minimum
                width and scroll sideways on phones instead of crushing Devanagari
                into one-letter columns; the 2–3 column tables still shrink to fit. */}
            <table style={{ width: "100%", maxWidth: 860, minWidth: block.head.length >= 4 ? 720 : undefined, borderCollapse: "collapse", fontSize: 15.5, background: cardBg, borderRadius: 14, overflow: "hidden" }}>
              <thead>
                <tr>
                  {block.head.map((h) => (
                    <th key={h} scope="col" style={{ textAlign: "left", padding: "12px 16px", borderBottom: "1px solid var(--line)", background: "color-mix(in oklab, var(--brand) 8%, transparent)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j} style={{ padding: "12px 16px", borderBottom: "1px solid var(--line)", color: j === 0 ? "var(--ink-1)" : "var(--ink-2)", fontWeight: j === 0 ? 600 : 400, verticalAlign: "top" }}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {block.note ? <p style={{ marginTop: 12, color: "var(--ink-3)", fontSize: 14, maxWidth: "80ch" }}>{block.note}</p> : null}
          </div>
        ) : null}

        {block.links && block.links.length ? (
          <div className="row" style={{ marginTop: 22, gap: 12, flexWrap: "wrap" }}>
            {block.links.map((l) => (
              <SmartLink key={l.href} href={l.href} className="btn btn-ghost" style={{ gap: 8 }}>
                {l.label} <ArrowIcon size={14} />
              </SmartLink>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function HindiPage({ data }: { data: HindiPageData }) {
  const route = ROUTES[data.key];
  const english = route.twin ? ROUTES[route.twin] : undefined;
  const C = DATA.contact;
  const base = SITE_URL.replace(/\/$/, "");

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "होम", item: `${base}/hi` },
      ...(data.key === "hiHome" ? [] : [{ "@type": "ListItem", position: 2, name: data.crumb, item: `${base}${route.path}` }]),
    ],
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "hi-IN",
    mainEntity: data.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="page-enter hi-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* HERO */}
      <section className="section bipe-pad" style={{ position: "relative", overflow: "hidden", paddingTop: 64, paddingBottom: 52 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: -180, top: -120, width: 460, height: 460, borderRadius: "50%", background: "color-mix(in oklab, var(--brand) 22%, transparent)", filter: "blur(120px)", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", right: -160, bottom: -160, width: 420, height: 420, borderRadius: "50%", background: "color-mix(in oklab, var(--accent) 26%, transparent)", filter: "blur(120px)", pointerEvents: "none" }} />
        <div className="container" style={{ position: "relative" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div className="eyebrow">{data.eyebrow}</div>
            {english ? (
              <Link href={english.path} hrefLang="en-IN" lang="en" style={{ fontSize: 13.5, color: "var(--ink-3)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                Read in English
              </Link>
            ) : null}
          </div>
          <h1 className="bipe-h1" style={{ marginTop: 16, maxWidth: "24ch" }}>
            {data.h1}
            {data.h1Accent ? <> <span style={accentStyle}>{data.h1Accent}</span></> : null}
          </h1>
          <p className="lead" style={{ marginTop: 20, maxWidth: "66ch" }}>{data.lead}</p>
          <div className="row" style={{ marginTop: 26, gap: 12, flexWrap: "wrap" }}>
            <Link href="/hi/apply" className="btn btn-primary btn-lg">
              सत्र {data.session} के लिए पूछताछ करें <ArrowIcon size={16} />
            </Link>
            <a href={C.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-lg">
              <WhatsAppIcon /> WhatsApp पर बात करें
            </a>
            <a href={`tel:${C.phone}`} className="btn btn-ghost btn-lg">
              कॉल करें {C.phone}
            </a>
          </div>
        </div>
      </section>

      {/* KEY FACTS */}
      {data.facts.length ? (
        <section className="section-tight" style={{ background: "var(--paper-2)" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
              {data.facts.map((f) => {
                const inner = (
                  <>
                    <div style={{ fontSize: 13, color: "var(--brand)", fontWeight: 600 }}>{f.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 650, color: "var(--ink-1)", marginTop: 6, lineHeight: 1.25, overflowWrap: "anywhere" }}>{f.value}</div>
                    {f.sub ? <div style={{ marginTop: 6, color: "var(--ink-3)", fontSize: 13.5 }}>{f.sub}</div> : null}
                  </>
                );
                return f.href ? (
                  <SmartLink key={f.label} href={f.href} className="card" style={{ padding: 20, background: "var(--paper)", textDecoration: "none", display: "block" }}>
                    {inner}
                  </SmartLink>
                ) : (
                  <article key={f.label} className="card" style={{ padding: 20, background: "var(--paper)" }}>
                    {inner}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {data.blocks.map((b, i) => (
        <Block key={i} block={b} alt={i % 2 === 1} />
      ))}

      {/* FAQ */}
      <section className="section" style={{ background: data.blocks.length % 2 === 1 ? "var(--paper-2)" : "var(--paper)" }}>
        <div className="container">
          <SectionHead eyebrow="अक्सर पूछे जाने वाले सवाल" title="आपके सवाल," accent="हमारे जवाब।" />
          <div style={{ marginTop: 26, display: "grid", gap: 12, maxWidth: "80ch" }}>
            {data.faqs.map((f, i) => (
              <article key={i} className="card" style={{ padding: "20px 24px", background: "var(--white)" }}>
                <h3 className="bipe-h3" style={{ fontSize: 17.5 }}>{f.q}</h3>
                <p style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 15.5 }}>{f.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div style={{ borderRadius: 28, border: "1px solid var(--line)", background: "var(--white)", padding: "40px clamp(22px, 5vw, 48px)", display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", alignItems: "center" }}>
            <div>
              <div className="eyebrow">एडमिशन टीम · {data.officeHours}</div>
              <h2 className="bipe-h2" style={{ marginTop: 12 }}>
                हमसे <span style={accentStyle}>हिंदी में बात करें।</span>
              </h2>
              <p style={{ marginTop: 12, color: "var(--ink-2)", fontSize: 16, maxWidth: "46ch" }}>
                ब्रांच, फ़ीस, हॉस्टल या JEECUP फ़ॉर्म — कोई भी सवाल पूछें। हम 24 घंटे के भीतर जवाब देते हैं।
              </p>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <Link href="/hi/apply" className="btn btn-primary btn-lg" style={{ justifyContent: "space-between" }}>
                पूछताछ फ़ॉर्म भरें <ArrowIcon size={16} />
              </Link>
              <a href={C.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-lg" style={{ justifyContent: "space-between" }}>
                WhatsApp {C.whatsappPhone} <WhatsAppIcon />
              </a>
              <a href={`tel:${C.phone}`} className="btn btn-ghost btn-lg" style={{ justifyContent: "space-between" }}>
                कॉल करें {C.phone} <ArrowIcon size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
