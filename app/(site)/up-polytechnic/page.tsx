import type { Metadata } from "next";
import Link from "next/link";
import { metadataFor, breadcrumbJsonLd } from "@/lib/seo";
import { ArrowIcon } from "@/components/shell/Icons";
import { PUBLIC_BRANCHES, PUBLIC_SEATS } from "@/lib/data";
import {
  ENTRANCE_EXAM,
  JEECUP_EXAM_WINDOW,
  JEECUP_FEE,
  JEECUP_REG_CLOSES,
  JEECUP_REG_OPENED,
  OPEN_SESSION,
} from "@/lib/admissionSeason";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("upPolytechnic");
}

/*
 * UP Polytechnic pillar — added 2 Dec 2026 (SEO audit section 5: "up
 * polytechnic" 27,100, "government polytechnic" 33,100, "polytechnic
 * courses list" 1,300 searches a month). It explains the system and links
 * every JEECUP and BTEUP guide on the site.
 *
 * Sources, both read 2 Dec 2026:
 *  - JEECUP 2027 Information Brochure (jeecup.admissions.nic.in, uploaded
 *    30 Nov 2026): the groups, who can apply, and the Group A rule (Class 10
 *    with at least 35%). Dates and fee come from lib/admissionSeason.ts,
 *    which was read from the same brochure.
 *  - JEECUP 2026 opening & closing rank report: which institutes allotted
 *    seats (pharmacy has separate counselling and is not in it) and which
 *    Group A courses they allotted. Counts are given rounded ("about",
 *    "more than") because some rows in the report carry no institute code.
 *    Shift / self-finance / PPP / minority-quota variants of a course are
 *    merged into the course.
 *
 * Refresh the numbers after JEECUP 2027 counselling.
 */

const WHO = [
  {
    label: "JEECUP",
    title: "Admission",
    body: "The Joint Entrance Examination Council (Polytechnic), Uttar Pradesh runs the entrance exam and the online counselling that allots every seat.",
    href: "/jeecup",
    cta: `${ENTRANCE_EXAM} guide`,
  },
  {
    label: "BTEUP",
    title: "Study and exams",
    body: "The Board of Technical Education, Uttar Pradesh sets the syllabus, holds the semester exams, declares results and awards the diploma.",
    href: "/bteup-student-login",
    cta: "BTEUP official links",
  },
  {
    label: "AICTE",
    title: "Approval",
    body: "The All India Council for Technical Education approves each college and the number of seats in every branch, every year.",
    href: "/approvals",
    cta: "BIPE's approvals",
  },
  {
    label: "AFRC",
    title: "Fees",
    body: "For private polytechnics, the state's fee committee approves each college's tuition. Government polytechnics charge the fee the state sets.",
    href: "/fees",
    cta: "BIPE's fees",
  },
];

const STATS = [
  { label: "Polytechnics", value: "400+", sub: "allotted seats in JEECUP 2026 counselling (pharmacy excluded)" },
  { label: "Government", value: "150+", sub: "plus government polytechnics run as public–private partnerships" },
  { label: "Aided", value: "about 20", sub: "privately managed, government-funded" },
  { label: "Private", value: "200+", sub: "fees approved college by college" },
];

/** Group A courses in JEECUP 2026 counselling, by how many colleges allotted seats in them. */
const COMMON_COURSES: { name: string; colleges: string }[] = [
  { name: "Civil Engineering", colleges: "about 290" },
  { name: "Electrical Engineering", colleges: "about 275" },
  { name: "Computer Science & Engineering", colleges: "about 200" },
  { name: "Mechanical Engineering (Production)", colleges: "about 200" },
  { name: "Mechanical Engineering", colleges: "about 110" },
  { name: "Electronics Engineering", colleges: "about 110" },
  { name: "Mechanical Engineering (Automobile)", colleges: "about 100" },
  { name: "Information Technology", colleges: "about 35" },
  { name: "Electronics & Communication Engineering", colleges: "about 25" },
  { name: "Chemical Engineering", colleges: "about 25" },
  { name: "Electrical & Electronics Engineering", colleges: "about 20" },
];

const SPECIALIST_COURSES = [
  "Mechanical Engineering (Maintenance)",
  "Textile Technology",
  "Paint Technology",
  "Architectural Assistantship",
  "Instrumentation & Control",
  "Electrical Engineering (Industrial Control)",
  "Plastic Mould Technology",
  "Civil Engineering (Environment & Pollution Control)",
  "Food Technology",
  "Mechanical Engineering (Refrigeration & Air-conditioning)",
  "Mechanical Engineering (Computer Aided Design)",
  "Chemical Engineering (Petro Chemical)",
  "Renewable Energy",
  "Interior Design & Decoration",
  "Textile Chemistry",
  "Leather Technology",
  "Printing Technology",
  "Mining Engineering",
  "Glass & Ceramic Engineering",
  "Carpet Technology",
  "Packaging Technology",
  "Mechatronics & Industrial Automation",
];

const GROUPS: { group: string; courses: string; who: string }[] = [
  { group: "A", courses: "3-year engineering & technology diplomas (BIPE's route)", who: "Class 10 passed with at least 35%" },
  { group: "B", courses: "Agriculture Engineering", who: "Class 10 passed with at least 35%" },
  { group: "C", courses: "Fashion Designing & Garment Technology, Home Science, Textile Design", who: "Class 10 passed with at least 35%" },
  { group: "D", courses: "Modern Office Management & Secretarial Practice, Library & Information Science", who: "Class 12 passed" },
  { group: "E1, E2", courses: "Diploma in Pharmacy (D.Pharm)", who: "Class 12 with Physics and Chemistry, plus Maths or Biology" },
  { group: "F", courses: "PG Diploma in Biotechnology (Tissue Culture)", who: "B.Sc. with Biology / Chemistry subjects" },
  { group: "G", courses: "PG Diplomas — computer applications, cyber security, data science, marketing and more", who: "Graduate degree" },
  { group: "H", courses: "Hotel Management & Catering Technology", who: "Class 12 passed with at least 35%" },
  { group: "I", courses: "Aircraft Maintenance Engineering", who: "Class 12 with Physics, Chemistry and Maths" },
  { group: "K1–K8", courses: "Lateral entry to the 2nd year of an engineering diploma", who: "Class 12 science or ITI" },
  { group: "L", courses: "Post Diploma in Industrial Safety", who: "Engineering diploma holders" },
];

const STEPS: { title: string; body: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Check you are eligible",
    body: "For the 3-year engineering diploma (Group A) you need Class 10 passed with at least 35%. Students from other states can apply too.",
    links: [
      { href: "/jeecup-eligibility-criteria", label: "Eligibility" },
      { href: "/jeecup-from-bihar", label: "Applying from Bihar" },
    ],
  },
  {
    title: "Fill the JEECUP form",
    body: `Online at jeecup.admissions.nic.in, ${JEECUP_REG_OPENED} to ${JEECUP_REG_CLOSES}. Fee ${JEECUP_FEE}.`,
    links: [{ href: "/jeecup-registration", label: "Form, step by step" }],
  },
  {
    title: "Prepare for the exam",
    body: "The Group A paper tests Maths, Physics and Chemistry at Class 10 level.",
    links: [
      { href: "/jeecup-syllabus", label: "Syllabus" },
      { href: "/jeecup-exam-pattern", label: "Exam pattern" },
      { href: "/jeecup-previous-year-papers", label: "Previous papers" },
    ],
  },
  {
    title: "Take the exam",
    body: `${ENTRANCE_EXAM} is held between ${JEECUP_EXAM_WINDOW}; your shift is announced on the portal.`,
    links: [{ href: "/jeecup-admit-card", label: "Admit card" }],
  },
  {
    title: "Get your rank",
    body: "The result gives your rank, and counselling runs on that rank.",
    links: [
      { href: "/jeecup-result", label: "Result" },
      { href: "/jeecup-rank-predictor", label: "Rank predictor" },
      { href: "/jeecup-cutoff-2026-bipe-vs-government", label: "Past cut-offs" },
    ],
  },
  {
    title: "Counselling and choice filling",
    body: "Pick colleges and branches in order of preference using their institute codes; seats are allotted round by round.",
    links: [
      { href: "/jeecup-counselling", label: "Counselling" },
      { href: "/jeecup-seat-allotment", label: "Seat allotment" },
    ],
  },
  {
    title: "Documents and reporting",
    body: "Verify your documents and report to the allotted college before the deadline, or the seat lapses.",
    links: [{ href: "/jeecup-document-verification-checklist", label: "Document checklist" }],
  },
];

const BTEUP_LINKS = [
  { href: "/bteup-student-login", label: "BTEUP student login" },
  { href: "/bteup-syllabus-2026", label: "Syllabus" },
  { href: "/bteup-semester-exam-dates-2026", label: "Exam dates" },
  { href: "/bteup-result-check", label: "Result" },
  { href: "/bteup-back-paper-supplementary-process", label: "Back paper" },
  { href: "/bteup-grading-cgpa-calculation", label: "Grading & CGPA" },
];

const FAQS = [
  {
    q: "What is UP Polytechnic?",
    a: "UP Polytechnic is the diploma system of Uttar Pradesh's government, aided and private polytechnics — mainly the 3-year engineering diploma after Class 10. Admission is through the JEECUP entrance exam and counselling, and BTEUP runs the semester exams and awards the diploma.",
  },
  {
    q: "Who conducts the UP Polytechnic entrance exam?",
    a: `The Joint Entrance Examination Council (Polytechnic), Uttar Pradesh, through ${ENTRANCE_EXAM}. Forms are open until ${JEECUP_REG_CLOSES} on jeecup.admissions.nic.in, and the exam is held between ${JEECUP_EXAM_WINDOW}.`,
  },
  {
    q: "What is the eligibility for UP Polytechnic?",
    a: "For the 3-year engineering diploma (Group A), Class 10 passed with at least 35% marks. Other groups need Class 12, a degree or a diploma, depending on the course; lateral entry to the 2nd year needs Class 12 science or ITI.",
  },
  {
    q: "How many government polytechnics are there in UP?",
    a: "More than 150 government polytechnics allotted seats in JEECUP 2026 counselling, alongside government polytechnics run as public–private partnerships, about 20 aided and more than 200 private polytechnics (pharmacy colleges, counselled separately, not counted).",
  },
  {
    q: "Which courses can I study in UP Polytechnic?",
    a: "The most common Group A courses are Civil, Electrical, Computer Science & Engineering, Mechanical (Production), Mechanical, Electronics and Mechanical (Automobile), each taught at 100 or more colleges. There are about 45 engineering and technology courses in all, plus pharmacy, fashion, hotel management and PG diplomas in other groups.",
  },
  {
    q: "Can students from other states take admission in UP Polytechnic?",
    a: "Yes. Students from other states, including Bihar, can take JEECUP and are considered in the open (general) category at counselling.",
  },
];

const accent = { color: "var(--brand)", fontStyle: "italic" as const, fontWeight: 400 };
const mono = {
  fontFamily: "var(--font-mono)",
  fontSize: 10,
  letterSpacing: "0.16em",
  textTransform: "uppercase" as const,
  color: "var(--brand)",
};
const thStyle = { ...mono, textAlign: "left" as const, padding: "12px 14px", color: "var(--ink-3)" };
const tdStyle = { padding: "13px 14px", verticalAlign: "top" as const, color: "var(--ink-2)", lineHeight: 1.6 };

function Heading({ eyebrow, lead, accentText }: { eyebrow: string; lead: string; accentText: string }) {
  return (
    <>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="bipe-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
        {lead}{" "}
        <span className="serif" style={accent}>
          {accentText}
        </span>
      </h2>
    </>
  );
}

export default function Page() {
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "UP Polytechnic", path: "/up-polytechnic" },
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

      {/* HERO */}
      <section className="section bipe-pad" style={{ paddingTop: 72, paddingBottom: 48 }}>
        <div className="container">
          <div className="eyebrow">UP Polytechnic · {ENTRANCE_EXAM} · session {OPEN_SESSION}</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "30ch" }}>
            UP Polytechnic 2027 —{" "}
            <span className="serif" style={accent}>
              how admission, study and the diploma work.
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "68ch" }}>
            UP Polytechnic means the diplomas taught at Uttar Pradesh&rsquo;s government, aided and
            private polytechnics — above all the 3-year engineering diploma after Class 10.{" "}
            <strong>{ENTRANCE_EXAM}</strong> decides admission: forms are open until{" "}
            {JEECUP_REG_CLOSES} and the exam is held between {JEECUP_EXAM_WINDOW}.{" "}
            <strong>BTEUP</strong> then runs the semester exams and awards the diploma, and{" "}
            <strong>AICTE</strong> approves every college. This guide puts the whole system on one
            page and links to a detailed guide for each step.
          </p>
          <div className="row" style={{ marginTop: 28, gap: 12, flexWrap: "wrap" }}>
            <Link href="/jeecup" className="btn btn-primary btn-lg">
              {ENTRANCE_EXAM} guide <ArrowIcon size={16} />
            </Link>
            <Link href="/jeecup-registration" className="btn btn-ghost btn-lg">
              How to fill the form
            </Link>
          </div>
        </div>
      </section>

      {/* WHO RUNS WHAT */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <Heading eyebrow="Who runs what" lead="Four bodies," accentText="one diploma." />
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {WHO.map((w) => (
              <article key={w.label} className="card" style={{ padding: 22, background: "var(--paper)" }}>
                <div style={mono}>{w.label}</div>
                <h3 className="bipe-h3" style={{ marginTop: 8, fontSize: 18 }}>{w.title}</h3>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.65 }}>{w.body}</p>
                <Link href={w.href} style={{ display: "inline-block", marginTop: 10, fontSize: 14 }}>
                  {w.cta} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="section">
        <div className="container">
          <Heading eyebrow="UP polytechnics in numbers · JEECUP 2026" lead="How many" accentText="colleges?" />
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {STATS.map((s) => (
              <article key={s.label} className="card" style={{ padding: 22, background: "var(--paper)" }}>
                <div style={mono}>{s.label}</div>
                <div className="serif" style={{ fontSize: 26, fontWeight: 500, color: "var(--ink-1)", marginTop: 8, lineHeight: 1.2 }}>{s.value}</div>
                <div style={{ marginTop: 8, color: "var(--ink-3)", fontSize: 13, lineHeight: 1.5 }}>{s.sub}</div>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 20, color: "var(--ink-3)", fontSize: 13, maxWidth: "76ch", lineHeight: 1.6 }}>
            Counted from JEECUP&rsquo;s 2026 opening and closing rank report: institutes that allotted
            at least one seat in counselling. Pharmacy colleges have a separate counselling and are not
            included. For Varanasi district college by college, see{" "}
            <Link href="/polytechnic-colleges-in-varanasi">polytechnic colleges in Varanasi</Link>.
          </p>
        </div>
      </section>

      {/* COURSES */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <Heading eyebrow="Polytechnic courses list · Group A" lead="Which courses," accentText="and where." />
          <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.7 }}>
            About 45 engineering and technology diplomas are taught after Class 10. Seven of them
            run at a hundred colleges or more; the rest are specialist courses at a handful of
            colleges each.
          </p>
          <div style={{ marginTop: 24, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 520, maxWidth: 760 }}>
              <caption style={{ captionSide: "bottom", textAlign: "left", paddingTop: 12, color: "var(--ink-3)", fontSize: 12.5 }}>
                Colleges that allotted seats in each course in JEECUP 2026 counselling (shift and
                self-finance variants counted with the course).
              </caption>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--line)" }}>
                  <th scope="col" style={thStyle}>Course</th>
                  <th scope="col" style={thStyle}>Colleges in UP</th>
                </tr>
              </thead>
              <tbody>
                {COMMON_COURSES.map((c) => (
                  <tr key={c.name} style={{ borderBottom: "1px solid var(--line)" }}>
                    <th scope="row" style={{ ...tdStyle, textAlign: "left", fontWeight: 600, color: "var(--ink-1)" }}>{c.name}</th>
                    <td style={tdStyle}>{c.colleges}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 22, color: "var(--ink-2)", maxWidth: "76ch", lineHeight: 1.7 }}>
            <strong>Specialist courses</strong>, each at a few colleges, include{" "}
            {SPECIALIST_COURSES.join(", ")}.
          </p>
          <p style={{ marginTop: 12, color: "var(--ink-2)", maxWidth: "76ch", lineHeight: 1.7 }}>
            BIPE teaches {PUBLIC_BRANCHES.length} of the common ones —{" "}
            {PUBLIC_BRANCHES.map((b) => b.name).join(", ")} — see <Link href="/courses">courses at BIPE</Link>.
          </p>
        </div>
      </section>

      {/* GROUPS */}
      <section className="section">
        <div className="container">
          <Heading eyebrow={`${ENTRANCE_EXAM} groups`} lead="Eleven groups —" accentText="pick yours first." />
          <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.7 }}>
            Each JEECUP group is a different kind of diploma with its own paper. You apply to the group
            for the course you want, so check it before you fill the form. From the {ENTRANCE_EXAM}{" "}
            Information Brochure:
          </p>
          <div style={{ marginTop: 24, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 680 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--line)" }}>
                  <th scope="col" style={thStyle}>Group</th>
                  <th scope="col" style={thStyle}>Courses</th>
                  <th scope="col" style={thStyle}>Who can apply</th>
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((g) => (
                  <tr
                    key={g.group}
                    style={{
                      borderBottom: "1px solid var(--line)",
                      background: g.group === "A" ? "color-mix(in oklab, var(--brand) 6%, transparent)" : undefined,
                    }}
                  >
                    <th scope="row" style={{ ...tdStyle, textAlign: "left", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--ink-1)", whiteSpace: "nowrap" }}>{g.group}</th>
                    <td style={tdStyle}>{g.courses}</td>
                    <td style={tdStyle}>{g.who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <Heading eyebrow="Admission, step by step" lead="From form" accentText="to first day." />
          <ol style={{ marginTop: 28, display: "grid", gap: 14, listStyle: "none", padding: 0, maxWidth: "82ch" }}>
            {STEPS.map((s, i) => (
              <li key={s.title} className="card" style={{ padding: "20px 24px", background: "var(--paper)", display: "grid", gridTemplateColumns: "auto 1fr", gap: 18 }}>
                <div className="serif" style={{ ...accent, fontSize: 28, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <h3 className="bipe-h3" style={{ fontSize: 17 }}>{s.title}</h3>
                  <p style={{ marginTop: 6, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.65 }}>{s.body}</p>
                  <div className="row" style={{ marginTop: 8, gap: 14, flexWrap: "wrap", fontSize: 14 }}>
                    {s.links.map((l) => (
                      <Link key={l.href} href={l.href}>{l.label} →</Link>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TYPES AND FEES */}
      <section className="section">
        <div className="container">
          <Heading eyebrow="Government, aided or private" lead="Which kind of" accentText="college?" />
          <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "74ch", lineHeight: 1.7 }}>
            All three teach the same BTEUP syllabus and award the same diploma. Government
            polytechnics charge the least — about ₹12,000–22,000 a year — but have fewer branches and
            close at higher ranks. Aided colleges are few. Private polytechnics have the most seats and
            branches; each one&rsquo;s tuition is approved by the state fee committee (AFRC) — BIPE&rsquo;s
            is ₹30,150 a year (2026-27). Eligible SC, ST, OBC, EWS and minority students can apply for
            the UP <Link href="/scholarships">post-matric scholarship</Link>.
          </p>
          <div className="row" style={{ marginTop: 18, gap: 16, flexWrap: "wrap", fontSize: 14.5 }}>
            <Link href="/private-vs-government-polytechnic">Private vs government →</Link>
            <Link href="/government-polytechnic-in-eastern-up">Government polytechnics in eastern UP →</Link>
            <Link href="/aided-polytechnic-uttar-pradesh">Aided polytechnics →</Link>
            <Link href="/polytechnic-colleges-in-varanasi">Colleges in Varanasi →</Link>
          </div>
        </div>
      </section>

      {/* DURING AND AFTER */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <Heading eyebrow="During and after the diploma" lead="Six semesters," accentText="then three roads." />
          <p style={{ marginTop: 16, color: "var(--ink-2)", maxWidth: "74ch", lineHeight: 1.7 }}>
            The engineering diploma runs for three years in six semesters, each ending in a BTEUP exam.
          </p>
          <div className="row" style={{ marginTop: 10, gap: 14, flexWrap: "wrap", fontSize: 14.5 }}>
            {BTEUP_LINKS.map((l) => (
              <Link key={l.href} href={l.href}>{l.label} →</Link>
            ))}
          </div>
          <ul style={{ marginTop: 22, color: "var(--ink-2)", maxWidth: "74ch", lineHeight: 1.8, paddingLeft: 20 }}>
            <li>
              <strong>A government job:</strong> Junior Engineer recruitment such as SSC JE, RRB JE and
              UPPCL JE — <Link href="/blog/government-jobs-after-polytechnic-diploma-2026">government jobs after a diploma</Link>.
            </li>
            <li>
              <strong>A private job:</strong> site, plant, maintenance and design roles —{" "}
              <Link href="/blog/polytechnic-salary-in-india-2026">polytechnic salaries</Link>.
            </li>
            <li>
              <strong>A B.Tech in three years:</strong> lateral entry to the 2nd year through UPTAC
              counselling — <Link href="/blog/diploma-to-btech-lateral-entry-up-aktu">lateral entry guide</Link>.
            </li>
          </ul>
        </div>
      </section>

      {/* BIPE */}
      <section className="section">
        <div className="container">
          <Heading eyebrow="Where BIPE fits" lead="BIPE, Varanasi —" accentText="JEECUP code 4455." />
          <ul style={{ marginTop: 22, color: "var(--ink-2)", maxWidth: "72ch", lineHeight: 1.8, paddingLeft: 20 }}>
            <li>
              {PUBLIC_BRANCHES.length} Group A branches, {PUBLIC_SEATS} seats:{" "}
              {PUBLIC_BRANCHES.map((b) => `${b.name} (${b.seats})`).join(", ")}.
            </li>
            <li>AFRC-approved tuition of ₹30,150 a year (2026-27), the same for every branch.</li>
            <li>AICTE-approved and BTEUP-affiliated, with an on-campus boys&rsquo; hostel in Phoolpur.</li>
          </ul>
          <div className="row" style={{ marginTop: 26, gap: 12, flexWrap: "wrap" }}>
            <Link href="/apply" className="btn btn-primary btn-lg">
              Enquire for {OPEN_SESSION} <ArrowIcon size={16} />
            </Link>
            <Link href="/visit" className="btn btn-ghost btn-lg">
              Plan a campus visit
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <Heading eyebrow="Frequently asked questions" lead="UP Polytechnic —" accentText="quick answers." />
          <div style={{ marginTop: 26, display: "grid", gap: 14, maxWidth: "80ch" }}>
            {FAQS.map((f) => (
              <article key={f.q} className="card" style={{ padding: "20px 24px", background: "var(--paper)" }}>
                <h3 className="bipe-h3" style={{ fontSize: 17, lineHeight: 1.4 }}>{f.q}</h3>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.65 }}>{f.a}</p>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 26, color: "var(--ink-3)", fontSize: 13, maxWidth: "80ch", lineHeight: 1.6 }}>
            Checked on 2 December 2026 against the {ENTRANCE_EXAM} Information Brochure and
            JEECUP&rsquo;s 2026 opening and closing rank report on jeecup.admissions.nic.in.
          </p>
        </div>
      </section>
    </div>
  );
}
