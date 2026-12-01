import type { Metadata } from "next";
import Link from "next/link";
import { metadataFor } from "@/lib/seo";
import { ArrowIcon } from "@/components/shell/Icons";
import { EarlyRegistrationForm } from "./EarlyRegistrationForm";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("earlyRegistration");
}

const BENEFITS = [
  {
    tag: "Session 2027-28",
    title: "Your enquiry counts toward 2027-28",
    body: "Every enquiry from now on is for session 2027-28, through JEECUP 2027. Session 2026-27 is full and classes are under way, so we say so plainly rather than promise a seat that does not exist.",
  },
  {
    tag: "Admissions guidance",
    title: "We walk you through the next cycle",
    body: "Our admissions team explains how admission to BIPE works — the four branches, the JEECUP route to code 4455, fees, hostel, and the documents to have ready before the next cycle opens. Free, on call or WhatsApp.",
  },
  {
    tag: "Popular branches fill first",
    title: "Computer Science and Mechanical go first",
    body: "CS and Mechanical seats are limited and were the first to fill in 2026-27. If either is your target for 2027-28, say so when we call.",
  },
  {
    tag: "Free · zero risk",
    title: "Completely free, completely non-binding",
    body: "The enquiry costs nothing and commits you to nothing. Visit, see the labs and hostel, talk to faculty — then decide.",
  },
];

const STEPS = [
  { n: "01", t: "Send your details", d: "Fill the short form below — name, phone, group and preferred branch. Two minutes." },
  { n: "02", t: "We call you back", d: "Admissions ring you in Hindi or English and talk you through the branches at code 4455, fees, hostel and the JEECUP 2027 route into them." },
  { n: "03", t: "Visit and decide", d: "Come and see BIPE Phoolpur — tour the campus, meet faculty, check the documents you will need, then decide before JEECUP 2027 counselling." },
];

export default function Page() {
  return (
    <div className="page-enter">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="section" style={{ position: "relative", overflow: "hidden", paddingTop: 76, paddingBottom: 40 }}>
        <div aria-hidden="true" style={{
          position: "absolute", inset: 0, opacity: 0.05,
          backgroundImage: "linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px)",
          backgroundSize: "64px 64px", pointerEvents: "none",
        }} />
        <div aria-hidden="true" style={{
          position: "absolute", right: -160, top: -120, width: 460, height: 460, borderRadius: "50%",
          background: "color-mix(in oklab, var(--brand) 20%, transparent)", filter: "blur(130px)", pointerEvents: "none",
        }} />
        <div className="container" style={{ position: "relative", maxWidth: 880 }}>
          <div className="eyebrow">Admissions enquiry · Session 2027-28 · JEECUP 2027</div>
          <h1 className="bipe-h1" style={{ marginTop: 18, maxWidth: "22ch" }}>
            Planning 2027-28?{" "}
            <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>Start the conversation now.</span>
          </h1>
          <p className="lead" style={{ marginTop: 22, maxWidth: "60ch" }}>
            Leave your details for <strong>session 2027-28</strong> and BIPE admissions will call you back within 24 hours — in Hindi or English —
            and walk you through the JEECUP 2027 route to code 4455: the four branches, fees, hostel and the documents to have ready.
            JEECUP 2027 registration is open until 20 April 2027 — we can help you fill it correctly.
          </p>
          <p lang="hi" style={{ marginTop: 14, maxWidth: "60ch", color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.7 }}>
            सत्र 2027-28 की तैयारी कर रहे हैं? नीचे details भरें — BIPE admissions 24 घंटे में आपको call करके JEECUP 2027 और code 4455 की पूरी जानकारी देंगे। JEECUP 2027 का फ़ॉर्म खुल गया है — अंतिम तिथि 20 अप्रैल 2027; फ़ॉर्म भरने में हम मदद करेंगे।
          </p>
          <p className="muted" style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-3)", maxWidth: "60ch" }}>
            Session 2026-27 is closed: JEECUP 2026 counselling ended with Round 5 in mid-August and classes began on 1 August 2026. This admissions enquiry is free.
          </p>
          <div className="row" style={{ gap: 12, marginTop: 28, flexWrap: "wrap" }}>
            <Link href="#register" className="btn btn-primary btn-lg">Talk to admissions <ArrowIcon size={16} /></Link>
            <Link href="/visit#book" className="btn btn-ghost btn-lg">See the campus first</Link>
          </div>
          <p className="muted" style={{ marginTop: 18, fontSize: 12.5, maxWidth: "62ch" }}>
            This form is an enquiry about <strong>session 2027-28</strong>; it is not a JEECUP registration, and it holds no seat.
          </p>
        </div>
      </section>

      {/* ── Benefits ─────────────────────────────────────────────────── */}
      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container">
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(248px, 1fr))", gap: 18 }}>
            {BENEFITS.map((b) => (
              <div key={b.title} className="card" style={{ padding: 24 }}>
                <div className="eyebrow" style={{ color: "var(--brand)" }}>{b.tag}</div>
                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 10, lineHeight: 1.3 }}>{b.title}</div>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14, lineHeight: 1.65 }}>{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">How it works</div>
          <h2 className="bipe-h2" style={{ marginTop: 12, maxWidth: "22ch" }}>Three steps. One phone call.</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginTop: 28 }}>
            {STEPS.map((s) => (
              <div key={s.n}>
                <div className="serif" style={{ fontStyle: "italic", fontWeight: 400, fontSize: 40, color: "var(--brand)", lineHeight: 0.9 }}>{s.n}</div>
                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 12 }}>{s.t}</div>
                <p style={{ marginTop: 8, color: "var(--ink-2)", fontSize: 14, lineHeight: 1.65 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Form ─────────────────────────────────────────────────────── */}
      <section id="register" className="section" style={{ background: "var(--paper-2)", scrollMarginTop: 96 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="card" style={{ padding: "40px 40px" }}>
            <div className="eyebrow" style={{ color: "var(--brand)" }}>Admissions Enquiry · Session 2027-28</div>
            <h2 className="bipe-h2" style={{ marginTop: 8, fontSize: 30 }}>
              Leave your details — we&rsquo;ll call you
              <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>.</span>
            </h2>
            <p className="muted" style={{ marginTop: 8, fontSize: 14, maxWidth: "56ch" }}>
              Fill the basics — our admissions team calls you back and talks you through the branches at code 4455 and the JEECUP 2027 route into them.
            </p>
            <div style={{ marginTop: 26 }}>
              <EarlyRegistrationForm />
            </div>
          </div>

          {/* Honest scope / fine print */}
          <p className="muted" style={{ marginTop: 20, fontSize: 12, lineHeight: 1.75 }}>
            <strong>The details:</strong> this form is an admissions enquiry about BIPE&rsquo;s own institute seats at the
            Phoolpur campus, JEECUP code 4455. It does not reserve a seat and holds nothing for you. Admission to session
            2027-28 is through JEECUP 2027 counselling, subject to seats and basic eligibility (Class 10 passed). Session 2026-27 is
            closed — classes began on 1 August 2026.
          </p>
        </div>
      </section>
    </div>
  );
}
