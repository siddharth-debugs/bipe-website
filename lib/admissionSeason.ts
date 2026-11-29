/**
 * Admission-cycle status — one source for every "which session?" string
 * the visitor-facing surfaces show.
 *
 * HISTORY
 * -------
 * 7 Sep 2026 — created. The "2026-27 is closed, enquire for 2027-28" line
 * had been hand-written on half the site and was missing from the four
 * surfaces that actually capture leads (homepage form, /contact, /visit,
 * WhatsApp FAB). Every lead surface now reads from here.
 *
 * 30 Nov 2026 — flipped the emphasis. The owner's direction: session
 * 2026-27 is closed, and from now on every visit and every enquiry counts
 * toward session 2027-28. So the site now LEADS with "Admissions 2027-28,
 * enquiries open" and mentions the closed session second, instead of
 * opening every surface with a closed door. The phases below replace the
 * old SEASON_IS_CLOSED boolean so the next two switches (JEECUP 2027 form
 * opens; counselling goes live) are a one-line change each.
 *
 * WHAT TO CHANGE, AND WHEN
 * ------------------------
 *   PHASE = "enquiry"      now: 2026-27 full, JEECUP 2027 schedule awaited
 *   PHASE = "jeecup_open"  the day jeecup.admissions.nic.in publishes the
 *                          JEECUP 2027 schedule and opens registration —
 *                          ONLY on the official portal's word, never on a
 *                          news site's (several reported "1 Dec 2026" while
 *                          the portal still showed session 2026)
 *   PHASE = "counselling"  JEECUP 2027 counselling rounds are live; the
 *                          bar steps aside and forms say enquiries are open
 *
 * When the 2027-28 cycle itself fills, roll the three session constants
 * forward (2027-28 → closed, 2028-29 → open, JEECUP 2028) and go back to
 * PHASE = "enquiry".
 */

/** The session with no seats left. */
export const CLOSED_SESSION = "2026-27";

/** The session every visit and enquiry now counts toward. */
export const OPEN_SESSION = "2027-28";

/** The entrance route into OPEN_SESSION. */
export const ENTRANCE_EXAM = "JEECUP 2027";

/** BIPE's institute code on the JEECUP choice list. */
export const INSTITUTE_CODE = "4455";

export type AdmissionPhase = "enquiry" | "jeecup_open" | "counselling";

/** Where the cycle stands. See the header for when to change it. */
export const PHASE: AdmissionPhase = "enquiry" as AdmissionPhase;

/**
 * True while BIPE cannot admit anyone this minute — i.e. outside JEECUP
 * counselling. Kept for older call sites; prefer PHASE in new code.
 */
export const SEASON_IS_CLOSED = PHASE !== "counselling";

/** Whether the site-wide status bar shows at all. */
export const SEASON_BAR_VISIBLE = PHASE !== "counselling";

/* ── Site-wide status bar (above the nav) ───────────────────────────── */

/** Left half — what the visitor can do now. Leads with the open session. */
export const SEASON_BAR_STATUS =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} registration is open`
    : `Admissions ${OPEN_SESSION} · enquiries open`;

/** The same, short enough for one line on a 360-pixel phone. */
export const SEASON_BAR_STATUS_SHORT =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} form open`
    : `${OPEN_SESSION} enquiries open`;

/** Right half — the route in, and the closed session as a footnote. */
export const SEASON_BAR_ACTION =
  PHASE === "jeecup_open"
    ? `Fill it on jeecup.admissions.nic.in, then choose BIPE code ${INSTITUTE_CODE} · session ${OPEN_SESSION}`
    : `Through ${ENTRANCE_EXAM} · BIPE code ${INSTITUTE_CODE} · session ${CLOSED_SESSION} is closed`;

/** Hindi line shown beside the English on wide screens. */
export const SEASON_BAR_HINDI =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} का फ़ॉर्म खुल गया है`
    : `सत्र ${OPEN_SESSION} के लिए पूछताछ शुरू`;

/* ── Inside every lead form, above the fields ───────────────────────── */

/**
 * The notice above the first field. Names the session the enquiry counts
 * toward first, then the closed session, so nobody hands over a phone
 * number believing there is a seat this year.
 */
export const FORM_SEASON_NOTICE =
  PHASE === "counselling"
    ? `Enquiries are open for session ${OPEN_SESSION} through ${ENTRANCE_EXAM}.`
    : PHASE === "jeecup_open"
      ? `This enquiry is for session ${OPEN_SESSION}. ${ENTRANCE_EXAM} registration is open, and admissions can help you fill the form and choose code ${INSTITUTE_CODE}.`
      : `This enquiry is for session ${OPEN_SESSION}, through ${ENTRANCE_EXAM}. Session ${CLOSED_SESSION} is closed.`;

/** Short form, for tight spaces like the WhatsApp panel subtitle. */
export const FORM_SEASON_NOTICE_SHORT =
  PHASE === "enquiry"
    ? `Enquiries for session ${OPEN_SESSION}`
    : `Session ${OPEN_SESSION} · ${ENTRANCE_EXAM}`;

/* ── After the form is submitted ────────────────────────────────────── */

/** Appended to every success message — the last thing a visitor reads. */
export const SUCCESS_SEASON_NOTE =
  PHASE === "counselling"
    ? `The call is about session ${OPEN_SESSION}.`
    : `The call is about session ${OPEN_SESSION} and the ${ENTRANCE_EXAM} route to BIPE, code ${INSTITUTE_CODE}.`;

/* ── Consent lines ──────────────────────────────────────────────────── */

/** What the visitor is consenting to be contacted about. */
export const CONSENT_SESSION = `${OPEN_SESSION} admissions`;

/* ── Small labels reused across the shell ───────────────────────────── */

/** Heading for the sticky bottom bar and similar admission blocks. */
export const ADMISSIONS_LABEL = `Admissions ${OPEN_SESSION}`;

/** Primary call to action wording on every enquiry button. */
export const ENQUIRE_LABEL = `Enquire for ${OPEN_SESSION}`;

/** Analytics: the session a visit or enquiry counts toward. */
export const ANALYTICS_SESSION = OPEN_SESSION;
