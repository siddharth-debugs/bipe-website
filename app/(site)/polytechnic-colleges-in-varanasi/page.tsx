import type { Metadata } from "next";
import Link from "next/link";
import { metadataFor, breadcrumbJsonLd } from "@/lib/seo";
import { ArrowIcon } from "@/components/shell/Icons";
import { PUBLIC_BRANCHES, PUBLIC_SEATS } from "@/lib/data";
import { CHECKED_ON, COLLEGES, GOVT_COUNT, NOT_IN_2026_REPORT, PRIVATE_COUNT, RATINGS_CHECKED_ON, bipeRating } from "@/lib/varanasiColleges";
import {
  ENTRANCE_EXAM,
  JEECUP_EXAM_WINDOW,
  JEECUP_REG_CLOSES,
  OPEN_SESSION,
} from "@/lib/admissionSeason";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("polytechnicCollegesInVaranasi");
}

/*
 * Polytechnic colleges in Varanasi — added 2 Dec 2026 (SEO audit section 5,
 * "Varanasi polytechnic comparison": "polytechnic college near me" 4,400,
 * "engineering colleges in varanasi" 720, "polytechnic college in varanasi"
 * 590 searches a month).
 *
 * The list, its sources and the Google ratings live in
 * lib/varanasiColleges.ts, shared with the Hindi twin
 * /hi/polytechnic-college-varanasi (Dec 2026).
 */

/** "Rated 4.5 from 447 Google reviews — the highest …" only while the rows say so. */
const BIPE_RATING_LINE = (() => {
  const r = bipeRating();
  if (!r) return null;
  const base = `Rated ${r.stars} from ${r.reviews} Google reviews`;
  return r.soleTop
    ? `${base} — the highest rating among the colleges above with more than 30 reviews (${RATINGS_CHECKED_ON}).`
    : `${base} (${RATINGS_CHECKED_ON}).`;
})();

const GOVT = GOVT_COUNT;
const PRIVATE = PRIVATE_COUNT;

const CHOOSE = [
  {
    title: "Start with your branch",
    body: "Each government polytechnic here runs only two engineering branches, and neither runs Computer Science & Engineering. If the branch you want is not in a college's row above, no rank will get it there.",
  },
  {
    title: "Be honest about your rank",
    body: "Government seats close early. In JEECUP 2026, Electrical Engineering at Government Polytechnic Kuru Pindra closed at rank 1,691 in Round 1 for the open category (UP candidates), and at 7,782 by Round 7. Private seats stay available into later rounds.",
  },
  {
    title: "Count the daily travel",
    body: "Several of these colleges are outside the city — at Phoolpur, Babatpur, Kaithi and Pindra. Check the bus or train route from your home, or whether the college has a hostel you can actually get a room in.",
  },
  {
    title: "Get the fee in writing",
    body: "Each private polytechnic's tuition is approved by the state fee committee (AFRC). Ask for the approved figure for your session in writing, and check your eligibility for the UP post-matric scholarship before you compare.",
  },
  {
    title: "Ask for placement proof",
    body: "Ask which companies hired from your branch last year, and how many students — names you can check, not a percentage.",
  },
  {
    title: "Visit before you list it",
    body: "Walk through the workshops and labs, sit in a class, and talk to current students. A visit takes half a day and settles most doubts.",
  },
];

const FAQS = [
  {
    q: "How many polytechnic colleges are there in Varanasi?",
    a: `In JEECUP 2026 counselling, ${COLLEGES.length} polytechnics in Varanasi district admitted students to engineering diplomas: ${GOVT} government and ${PRIVATE} private, including BIPE (code 4455). Three more institutes with engineering courses on the board's list did not appear in JEECUP's 2026 rank report, and the district also has many pharmacy (D.Pharm) colleges.`,
  },
  {
    q: "Which government polytechnics are in Varanasi?",
    a: "Two: Government Polytechnic, Kuru Pindra (JEECUP code 4478 — Electrical Engineering and Textile Technology) and Government Girls Polytechnic, Varanasi (code 4401 — Electronics Engineering and Information Technology, for girls).",
  },
  {
    q: "Is there a government polytechnic in Varanasi for Computer Science?",
    a: "Neither government polytechnic in Varanasi district admitted to Computer Science & Engineering in JEECUP 2026; the girls' polytechnic offers Information Technology. Computer Science & Engineering is available at several private polytechnics, including BIPE.",
  },
  {
    q: "How do I get admission to a polytechnic in Varanasi?",
    a: `Through ${ENTRANCE_EXAM}: fill the form by ${JEECUP_REG_CLOSES}, take the exam (${JEECUP_EXAM_WINDOW}), then choose colleges and branches in counselling using their institute codes. BIPE's code is 4455.`,
  },
  {
    q: "What is the fee at polytechnic colleges in Varanasi?",
    a: "Government polytechnics charge about ₹12,000–22,000 a year. Each private polytechnic's tuition is approved by the state fee committee (AFRC); BIPE's is ₹30,150 a year (2026-27), the same for every branch.",
  },
  {
    q: "Which is the best polytechnic college in Varanasi?",
    a: "There is no official ranking of polytechnics in Varanasi. Choose by the branch you want, your JEECUP rank, the approved fee, travel or hostel, and placement records you can check — and visit before you fill your choices.",
  },
];

const thStyle = {
  textAlign: "left" as const,
  padding: "12px 14px",
  fontFamily: "var(--font-mono)",
  fontSize: 10,
  letterSpacing: "0.16em",
  textTransform: "uppercase" as const,
  color: "var(--ink-3)",
};
const tdStyle = {
  padding: "14px",
  verticalAlign: "top" as const,
  color: "var(--ink-2)",
  lineHeight: 1.6,
};
const accent = {
  color: "var(--brand)",
  fontStyle: "italic" as const,
  fontWeight: 400,
};

export default function Page() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Polytechnic Colleges in Varanasi", path: "/polytechnic-colleges-in-varanasi" },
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

  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Polytechnic colleges in Varanasi district (JEECUP 2026 counselling)",
    numberOfItems: COLLEGES.length,
    itemListElement: COLLEGES.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${c.name} (JEECUP code ${c.code})`,
    })),
  };

  return (
    <div className="page-enter">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />

      {/* HERO */}
      <section className="section bipe-pad" style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container">
          <div className="eyebrow">Varanasi district · {ENTRANCE_EXAM} · checked {CHECKED_ON}</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "30ch" }}>
            Polytechnic colleges in Varanasi —{" "}
            <span className="serif" style={accent}>
              the full list, side by side.
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "66ch" }}>
            {COLLEGES.length} polytechnics in Varanasi district admitted students to engineering
            diplomas through JEECUP 2026 counselling: <strong>{GOVT} government</strong> —
            Government Polytechnic Kuru Pindra and Government Girls Polytechnic — and{" "}
            <strong>{PRIVATE} private</strong>, including BIPE (code 4455). Below are their
            JEECUP codes and the branches each one actually admitted to, how fees work, and how to
            choose. Admission for {OPEN_SESSION} is through {ENTRANCE_EXAM}; forms are open until{" "}
            {JEECUP_REG_CLOSES}.
          </p>
          <div className="row" style={{ marginTop: 28, gap: 12, flexWrap: "wrap" }}>
            <Link href="/jeecup" className="btn btn-primary btn-lg">
              {ENTRANCE_EXAM} guide <ArrowIcon size={16} />
            </Link>
            <Link href="/jeecup-cutoff-2026-bipe-vs-government" className="btn btn-ghost btn-lg">
              Cut-offs: BIPE vs government
            </Link>
            <Link href="/up-polytechnic" className="btn btn-ghost btn-lg">
              How UP Polytechnic works
            </Link>
          </div>
        </div>
      </section>

      {/* THE LIST */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="eyebrow">The list · JEECUP 2026 counselling</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            Codes, type and{" "}
            <span className="serif" style={accent}>
              branches.
            </span>
          </h2>
          <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.7 }}>
            Branches are the after-10th engineering branches each college allotted in JEECUP 2026
            counselling, from JEECUP&rsquo;s opening and closing rank report. BIPE&rsquo;s row shows
            its own {OPEN_SESSION} branches. Use the code to find a college quickly at choice
            filling.
          </p>
          <div style={{ marginTop: 28, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 760 }}>
              <caption style={{ captionSide: "bottom", textAlign: "left", paddingTop: 12, color: "var(--ink-3)", fontSize: 12.5 }}>
                Source: JEECUP 2026 opening &amp; closing rank report (jeecup.admissions.nic.in), read{" "}
                {CHECKED_ON}. BIPE: {OPEN_SESSION} branches. Google ratings (number of reviews in brackets) and listing status as shown on Google on {RATINGS_CHECKED_ON}.
              </caption>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--line)" }}>
                  <th scope="col" style={thStyle}>Code</th>
                  <th scope="col" style={thStyle}>College</th>
                  <th scope="col" style={thStyle}>Type</th>
                  <th scope="col" style={thStyle}>Google rating</th>
                  <th scope="col" style={thStyle}>Engineering branches</th>
                </tr>
              </thead>
              <tbody>
                {COLLEGES.map((c) => (
                  <tr
                    key={c.code}
                    style={{
                      borderBottom: "1px solid var(--line)",
                      background: c.code === "4455" ? "color-mix(in oklab, var(--brand) 6%, transparent)" : undefined,
                    }}
                  >
                    <td style={{ ...tdStyle, fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--ink-1)" }}>{c.code}</td>
                    <th scope="row" style={{ ...tdStyle, textAlign: "left", fontWeight: 600, color: "var(--ink-1)" }}>
                      {c.name}
                      <div style={{ fontWeight: 400, fontSize: 12.5, color: "var(--ink-3)", marginTop: 2 }}>{c.area}</div>
                    </th>
                    <td style={tdStyle}>{c.type}</td>
                    <td style={{ ...tdStyle, whiteSpace: "nowrap" }}>
                      {c.rating
                        ? `${c.rating.stars.toFixed(1)} ★ (${c.rating.reviews.toLocaleString("en-IN")})`
                        : c.googleStatus ?? "—"}
                    </td>
                    <td style={tdStyle}>
                      {c.branches}
                      {c.note ? (
                        <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 4 }}>{c.note}</div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 20, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.7, fontSize: 14 }}>
            The Board of Technical Education&rsquo;s institute list for Varanasi also names{" "}
            {NOT_IN_2026_REPORT.map((c, i) => (
              <span key={c.code}>
                {i > 0 ? (i === NOT_IN_2026_REPORT.length - 1 ? " and " : ", ") : ""}
                {c.name} ({c.code})
              </span>
            ))}
            , which do not appear in JEECUP&rsquo;s 2026 rank report — check their current branches
            with them directly. The district&rsquo;s many pharmacy (D.Pharm) colleges are not
            included here.
          </p>
        </div>
      </section>

      {/* FEES */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">Fees</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            What a year{" "}
            <span className="serif" style={accent}>
              costs.
            </span>
          </h2>
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {[
              { label: "Government polytechnics", value: "₹12,000–22,000", sub: "a year, set by the state" },
              { label: "Private polytechnics", value: "AFRC-approved", sub: "a separate approved fee for each college — ask for it in writing" },
              { label: "BIPE", value: "₹30,150", sub: "a year (2026-27), the same for every branch" },
            ].map((s) => (
              <article key={s.label} className="card" style={{ padding: 22, background: "var(--paper)" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--brand)" }}>{s.label}</div>
                <div className="serif" style={{ fontSize: 24, fontWeight: 500, color: "var(--ink-1)", marginTop: 8, lineHeight: 1.2 }}>{s.value}</div>
                <div style={{ marginTop: 8, color: "var(--ink-3)", fontSize: 13, lineHeight: 1.5 }}>{s.sub}</div>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 22, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.7 }}>
            SC, ST, OBC, EWS and minority students can apply for the UP government&rsquo;s{" "}
            <Link href="/scholarships">post-matric scholarship</Link>, which can cover all or part of the
            tuition at both government and private polytechnics. For the full trade-off, see{" "}
            <Link href="/private-vs-government-polytechnic">private vs government polytechnic</Link>.
          </p>
        </div>
      </section>

      {/* HOW TO CHOOSE */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="eyebrow">How to choose</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            Six checks before{" "}
            <span className="serif" style={accent}>
              choice filling.
            </span>
          </h2>
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {CHOOSE.map((c, i) => (
              <article key={c.title} className="card" style={{ padding: 24, background: "var(--paper)" }}>
                <div className="serif" style={{ ...accent, fontSize: 28, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</div>
                <h3 className="bipe-h3" style={{ marginTop: 10, fontSize: 18 }}>{c.title}</h3>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.65 }}>{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* WHERE BIPE FITS */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">Where BIPE fits</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
            BIPE, Phoolpur —{" "}
            <span className="serif" style={accent}>
              code 4455.
            </span>
          </h2>
          <ul style={{ marginTop: 22, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.8, paddingLeft: 20 }}>
            <li>
              {PUBLIC_BRANCHES.length} branches, {PUBLIC_SEATS} seats:{" "}
              {PUBLIC_BRANCHES.map((b) => `${b.name} (${b.seats})`).join(", ")}.
            </li>
            {BIPE_RATING_LINE ? <li>{BIPE_RATING_LINE}</li> : null}
            <li>AFRC-approved tuition of ₹30,150 a year (2026-27), the same for every branch.</li>
            <li>AICTE-approved, BTEUP-affiliated, with an on-campus boys&rsquo; hostel.</li>
            <li>
              Last year&rsquo;s closing ranks, branch by branch:{" "}
              <Link href="/jeecup-cutoff-2026-bipe-vs-government">BIPE vs government cut-offs</Link>.
            </li>
          </ul>
          <div className="row" style={{ marginTop: 26, gap: 12, flexWrap: "wrap" }}>
            <Link href="/visit" className="btn btn-primary btn-lg">
              Plan a campus visit <ArrowIcon size={16} />
            </Link>
            <Link href="/why-bipe" className="btn btn-ghost btn-lg">
              Why families choose BIPE
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="eyebrow">Frequently asked questions</div>
          <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "28ch" }}>
            Polytechnic in Varanasi —{" "}
            <span className="serif" style={accent}>
              quick answers.
            </span>
          </h2>
          <div style={{ marginTop: 26, display: "grid", gap: 14, maxWidth: "80ch" }}>
            {FAQS.map((f) => (
              <article key={f.q} className="card" style={{ padding: "20px 24px", background: "var(--paper)" }}>
                <h3 className="bipe-h3" style={{ fontSize: 17, lineHeight: 1.4 }}>{f.q}</h3>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.65 }}>{f.a}</p>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 26, color: "var(--ink-3)", fontSize: 13, maxWidth: "80ch", lineHeight: 1.6 }}>
            Checked on {CHECKED_ON} against JEECUP&rsquo;s 2026 opening and closing rank report on
            jeecup.admissions.nic.in. Colleges add and drop branches between years — confirm in the{" "}
            {ENTRANCE_EXAM} choice-filling list before you lock your choices.
          </p>
        </div>
      </section>
    </div>
  );
}
