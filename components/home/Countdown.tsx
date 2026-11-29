import React from "react";
import Link from "next/link";
import { ArrowIcon } from "@/components/shell/Icons";
import {
  CLOSED_SESSION,
  ENQUIRE_LABEL,
  ENTRANCE_EXAM,
  INSTITUTE_CODE,
  OPEN_SESSION,
} from "@/lib/admissionSeason";

/**
 * "Your route to session 2027-28" — the homepage block that used to be
 * the 2026-27 class-start countdown.
 *
 * 30 Nov 2026: the countdown target (1 Aug 2026) is long past and the block
 * had become a "classes have begun, admission is closed" notice — a closed
 * door in the middle of the homepage. The owner's direction is that every
 * visit now counts toward session 2027-28, so the space now shows the three
 * steps from today to a 2027-28 seat. No JEECUP 2027 dates appear here on
 * purpose: the council has not published them, and the step text says so
 * instead of guessing. Kept under the old export name so the homepage's
 * dynamic import is unchanged. No client code — it no longer ticks.
 */
const STEPS: { n: string; title: string; body: string }[] = [
  {
    n: "01",
    title: "Enquire now",
    body: "Admissions calls you back within 24 hours, Monday to Saturday, in Hindi or English — branches, fees, hostel, campus visit.",
  },
  {
    n: "02",
    title: `${ENTRANCE_EXAM} form`,
    body: "Official dates are awaited from the JEECUP council. We help you fill the form correctly when registration opens.",
  },
  {
    n: "03",
    title: `Choose code ${INSTITUTE_CODE}`,
    body: "Add BIPE to your counselling choices after the result. We guide you round by round until you report to campus.",
  },
];

export const Countdown = () => (
  <section className="section">
    <div className="container">
      <div
        className="reveal bipe-split bipe-pad-box"
        style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 40, alignItems: "center", border: "1px solid var(--line)", background: "var(--brand-tint)", borderRadius: 24, padding: 40 }}
      >
        <div>
          <div className="row" style={{ alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span className="live-dot" />
            <span className="eyebrow" style={{ color: "var(--brand)" }}>
              Session {OPEN_SESSION} · enquiries open
            </span>
          </div>
          <h2 className="bipe-h2">
            Your route to <span className="serif">{OPEN_SESSION}.</span>
          </h2>
          <p className="lead" style={{ marginTop: 14 }}>
            Every enquiry from now on is for session {OPEN_SESSION}. Admission is through {ENTRANCE_EXAM} under BIPE code {INSTITUTE_CODE}. Session {CLOSED_SESSION} is full and classes are under way.
          </p>
          <p lang="hi" style={{ marginTop: 10, fontSize: 15, color: "var(--ink-2)" }}>
            अब हर पूछताछ सत्र {OPEN_SESSION} के लिए है — {ENTRANCE_EXAM} के ज़रिए, BIPE कोड {INSTITUTE_CODE}।
          </p>
          <div className="row" style={{ marginTop: 22, flexWrap: "wrap" }}>
            <Link href="/apply" className="btn btn-primary">{ENQUIRE_LABEL} <ArrowIcon /></Link>
            <Link href="/jeecup" className="btn btn-ghost">{ENTRANCE_EXAM} guide</Link>
          </div>
        </div>

        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
          {STEPS.map((s) => (
            <li
              key={s.n}
              style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 16, alignItems: "start", padding: "18px 20px", background: "var(--white)", border: "1px solid var(--line)", borderRadius: 14 }}
            >
              <span className="serif" style={{ fontSize: 30, lineHeight: 1, color: "var(--brand)", fontStyle: "italic" }}>{s.n}</span>
              <span>
                <span style={{ display: "block", fontWeight: 600, fontSize: 16 }}>{s.title}</span>
                <span style={{ display: "block", marginTop: 4, fontSize: 14, lineHeight: 1.5, color: "var(--ink-2)" }}>{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);
