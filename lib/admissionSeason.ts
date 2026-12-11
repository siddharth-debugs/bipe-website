import { toHindiDate } from "@/lib/hindi";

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
 *   PHASE = "enquiry"      2026-27 full, JEECUP 2027 schedule awaited
 *                          (30 Nov 2026)
 *   PHASE = "jeecup_open"  NOW — set 1 Dec 2026, the day the official portal
 *                          posted "Online Application Form for UPJEE
 *                          (Polytechnic) 2027 … have been started" (notice
 *                          dated 1 Dec 2026) and the Information Brochure
 *                          2027 gave the dates below. Only ever flip on the
 *                          official portal's word, never a news site's.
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
export const PHASE: AdmissionPhase = "jeecup_open" as AdmissionPhase;

/* ── Official JEECUP 2027 dates ─────────────────────────────────────────
 * Source: JEECUP Information Brochure 2027 (jeecup.admissions.nic.in,
 * "Information Brochure – 2027"), read 1 Dec 2026: online applications
 * 01-12-2026 to 20-04-2027 (141 days); exam for all groups between 07 and
 * 15 May 2027, shifts announced later on the portal; fee ₹300 General/OBC,
 * ₹200 SC/ST per application. Result and counselling dates: not announced. */
export const JEECUP_REG_OPENED = "1 December 2026";
export const JEECUP_REG_CLOSES = "20 April 2027";
export const JEECUP_REG_CLOSES_SHORT = "20 April";
export const JEECUP_EXAM_WINDOW = "7–15 May 2027";
export const JEECUP_FEE = "₹300 (SC/ST ₹200)";

/**
 * The official JEECUP 2027 applicant portal (admissions.nic.in). The header's
 * "Apply for JEECUP 2027" popup saves the student's name + mobile to the
 * backend first, then sends them here. Owner-supplied link, Dec 2026 — when
 * the portal moves for the next cycle, change it here and nowhere else.
 */
export const JEECUP_APPLY_URL =
  "https://admissions.nic.in/JEECUP/Applicant/root/home.aspx?enc=k5U5Gp8NR6abhZ8Lld4oWhG8zHLvKrrpD40ei4JpQDPbFKvjTuTNZgy9u3Odc1wqJLDZLRjWq7NPpNhpeK+nqw==";

/**
 * The `source` a JEECUP-apply lead is stored under. It rides the backend's
 * `enquiry` ingest (same route as Early Registration) so no Django migration
 * is needed; the admin Inbox gives these their own "JEECUP Apply" chip.
 */
export const SOURCE_JEECUP_APPLY = "jeecup-2027-apply";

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
    ? `Last date ${JEECUP_REG_CLOSES_SHORT} · apply on jeecup.admissions.nic.in, then choose BIPE code ${INSTITUTE_CODE} · session ${OPEN_SESSION}`
    : `Through ${ENTRANCE_EXAM} · BIPE code ${INSTITUTE_CODE} · session ${CLOSED_SESSION} is closed`;

/** Hindi line shown beside the English on wide screens. */
export const SEASON_BAR_HINDI =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} का फ़ॉर्म खुल गया है — अंतिम तिथि ${toHindiDate(JEECUP_REG_CLOSES_SHORT)}`
    : `सत्र ${OPEN_SESSION} के लिए पूछताछ शुरू`;

/* ── Hindi pages (Dec 2026) ─────────────────────────────────────────────
   On a page served in Hindi (/hi/*, Hindi blog posts) the bar, the phone
   CTA bar and the footer speak Hindi. Same phases, same sources as the
   English lines above — change them together. */

export const SEASON_BAR_STATUS_HI =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} का रजिस्ट्रेशन खुला है`
    : `सत्र ${OPEN_SESSION} के लिए पूछताछ शुरू`;

export const SEASON_BAR_STATUS_SHORT_HI =
  PHASE === "jeecup_open"
    ? `${ENTRANCE_EXAM} फ़ॉर्म खुला है`
    : `सत्र ${OPEN_SESSION} की पूछताछ शुरू`;

export const SEASON_BAR_ACTION_HI =
  PHASE === "jeecup_open"
    ? `अंतिम तिथि ${toHindiDate(JEECUP_REG_CLOSES_SHORT)} · jeecup.admissions.nic.in पर आवेदन करें, फिर BIPE कोड ${INSTITUTE_CODE} चुनें · सत्र ${OPEN_SESSION}`
    : `${ENTRANCE_EXAM} के ज़रिए · BIPE कोड ${INSTITUTE_CODE} · सत्र ${CLOSED_SESSION} बंद है`;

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
      ? `This enquiry is for session ${OPEN_SESSION}. ${ENTRANCE_EXAM} registration is open until ${JEECUP_REG_CLOSES}, and admissions can help you fill the form and choose code ${INSTITUTE_CODE}.`
      : `This enquiry is for session ${OPEN_SESSION}, through ${ENTRANCE_EXAM}. Session ${CLOSED_SESSION} is closed.`;

/** Short form, for tight spaces like the WhatsApp panel subtitle. */
export const FORM_SEASON_NOTICE_SHORT =
  PHASE === "enquiry"
    ? `Enquiries for session ${OPEN_SESSION}`
    : `Session ${OPEN_SESSION} · ${ENTRANCE_EXAM}`;

/** Hindi versions of the two notices above, for forms on Hindi pages. */
export const FORM_SEASON_NOTICE_HI =
  PHASE === "counselling"
    ? `सत्र ${OPEN_SESSION} के लिए ${ENTRANCE_EXAM} के ज़रिए पूछताछ शुरू है।`
    : PHASE === "jeecup_open"
      ? `यह पूछताछ सत्र ${OPEN_SESSION} के लिए है। ${ENTRANCE_EXAM} का रजिस्ट्रेशन ${toHindiDate(JEECUP_REG_CLOSES)} तक खुला है — एडमिशन टीम फ़ॉर्म भरने और कोड ${INSTITUTE_CODE} चुनने में मदद कर सकती है।`
      : `यह पूछताछ सत्र ${OPEN_SESSION} के लिए है, ${ENTRANCE_EXAM} के ज़रिए। सत्र ${CLOSED_SESSION} बंद है।`;

export const FORM_SEASON_NOTICE_SHORT_HI =
  PHASE === "enquiry"
    ? `सत्र ${OPEN_SESSION} के लिए पूछताछ`
    : `सत्र ${OPEN_SESSION} · ${ENTRANCE_EXAM}`;

/* ── After the form is submitted ────────────────────────────────────── */

/** Appended to every success message — the last thing a visitor reads. */
export const SUCCESS_SEASON_NOTE =
  PHASE === "counselling"
    ? `The call is about session ${OPEN_SESSION}.`
    : `The call is about session ${OPEN_SESSION} and the ${ENTRANCE_EXAM} route to BIPE, code ${INSTITUTE_CODE}.`;

/** Hindi version, for forms on Hindi pages. */
export const SUCCESS_SEASON_NOTE_HI =
  PHASE === "counselling"
    ? `कॉल सत्र ${OPEN_SESSION} के बारे में होगी।`
    : `कॉल सत्र ${OPEN_SESSION} और ${ENTRANCE_EXAM} से BIPE (कोड ${INSTITUTE_CODE}) में प्रवेश के बारे में होगी।`;

/* ── Consent lines ──────────────────────────────────────────────────── */

/** What the visitor is consenting to be contacted about. */
export const CONSENT_SESSION = `${OPEN_SESSION} admissions`;

/* ── Small labels reused across the shell ───────────────────────────── */

/** Heading for the sticky bottom bar and similar admission blocks. */
export const ADMISSIONS_LABEL = `Admissions ${OPEN_SESSION}`;

/** Primary call to action wording on every enquiry button. */
export const ENQUIRE_LABEL = `Enquire for ${OPEN_SESSION}`;

/** Hindi versions of the two labels above, for pages served in Hindi. */
export const ADMISSIONS_LABEL_HI = `प्रवेश ${OPEN_SESSION}`;
export const ENQUIRE_LABEL_HI = `सत्र ${OPEN_SESSION} के लिए पूछताछ`;

/** Analytics: the session a visit or enquiry counts toward. */
export const ANALYTICS_SESSION = OPEN_SESSION;
