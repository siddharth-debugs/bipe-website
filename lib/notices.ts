/**
 * Official notices and circulars shown on /notices and /hi/notices.
 *
 * Adopted from BITE's Notices page on the owner's go-ahead of 22 Dec 2026
 * ("Admissions + students"). BITE edits its notices in an admin panel; BIPE
 * keeps them in this file instead. The daily scheduled task
 * "bipe-official-notices-watch" reads the official websites, drafts new
 * entries in English and Hindi, and they go live through a pull request only
 * when Praveen says "push it".
 *
 * Rules for every entry (the watch follows them too; lib/notices.test.ts
 * checks what it can):
 *   - Official sources only: JEECUP, BTEUP and its exam portal, UP
 *     Scholarship, AICTE / National Scholarship Portal, UPTAC, NTA. Never a
 *     news or aggregator site.
 *   - Every date is read from the official document itself, and
 *     `officialUrl` points at that document or page.
 *   - Never mention Dairy Engineering: the branch is closed and is removed
 *     silently, never announced.
 *   - Never cite BTEUP's college or seat search: its data for BIPE is out of
 *     date (owner, 2 Dec 2026). BTEUP notices and circulars are fine.
 *   - English and Hindi say the same thing, with the same dates, numbers and
 *     links.
 *
 * A notice is a record of what the official body announced, so its text is
 * written out here rather than read from lib/admissionSeason.ts. When the body
 * changes something (say, extends a deadline), add a new notice and set
 * `expiresISO` on the old one, and update the site pages it affects.
 */

export type NoticeCategory = "admission" | "exam" | "scholarship" | "circular";

export type Notice = {
  /** Stable id: issue date + short slug, e.g. "2026-12-01-jeecup-2027-form". */
  id: string;
  category: NoticeCategory;
  /** The issuing body, as it names itself: "JEECUP", "BTEUP", "UP Scholarship", "AICTE", "UPTAC", "NTA". */
  source: string;
  /** Date printed on the official notice (YYYY-MM-DD). */
  issuedISO: string;
  /** Date the notice was added to bipe.ac.in (YYYY-MM-DD). */
  publishedISO: string;
  /**
   * Last day the notice is useful (YYYY-MM-DD). After it, the notice moves to
   * "Past notices". The pages revalidate hourly, so no deploy is needed.
   */
  expiresISO?: string;
  title: string;
  titleHi: string;
  /** One to three short plain-text paragraphs. No HTML. */
  body: string[];
  bodyHi: string[];
  /** The official notice or page. */
  officialUrl: string;
  officialLabel: string;
  officialLabelHi: string;
  /** The matching BIPE guide, if any. `pathHi` is its Hindi twin, else `path` is used. */
  guide?: { path: string; label: string; pathHi?: string; labelHi: string };
  /** Shown above the rest. Keep to one or two at a time. */
  pinned?: boolean;
};

export const NOTICE_CATEGORY_LABEL: Record<NoticeCategory, { en: string; hi: string }> = {
  admission: { en: "Admission", hi: "प्रवेश" },
  exam: { en: "Exam", hi: "परीक्षा" },
  scholarship: { en: "Scholarship", hi: "छात्रवृत्ति" },
  circular: { en: "Circular", hi: "परिपत्र" },
};

export const NOTICES: Notice[] = [
  // Verified 22 Dec 2026 on the official portal (notice of 1 Dec 2026, "Online
  // Application Form for UPJEE (Polytechnic) 2027 … have been started") and
  // the portal's instructions page (fee table).
  {
    id: "2026-12-01-jeecup-2027-application-form",
    category: "admission",
    source: "JEECUP",
    issuedISO: "2026-12-01",
    publishedISO: "2026-12-22",
    expiresISO: "2027-04-20",
    pinned: true,
    title: "JEECUP 2027 application form open until 20 April 2027",
    titleHi: "JEECUP 2027 का आवेदन फ़ॉर्म 20 अप्रैल 2027 तक खुला है",
    body: [
      "The Joint Entrance Examination Council (Polytechnic), Uttar Pradesh opened the online application form for UPJEE (Polytechnic) 2027 on 1 December 2026. The last date to apply is 20 April 2027.",
      "Fee: ₹300 for General/OBC or ₹200 for SC/ST, for each group you apply in, plus bank charges. Apply only on jeecup.admissions.nic.in.",
      "BIPE's institute code in JEECUP counselling is 4455.",
    ],
    bodyHi: [
      "संयुक्त प्रवेश परीक्षा परिषद (पॉलिटेक्निक), उत्तर प्रदेश ने UPJEE (पॉलिटेक्निक) 2027 का ऑनलाइन आवेदन फ़ॉर्म 1 दिसंबर 2026 को शुरू किया। आवेदन की अंतिम तिथि 20 अप्रैल 2027 है।",
      "फ़ीस: हर ग्रुप के लिए सामान्य/OBC ₹300 या SC/ST ₹200, साथ में बैंक शुल्क। आवेदन सिर्फ़ jeecup.admissions.nic.in पर करें।",
      "JEECUP काउंसलिंग में BIPE का संस्थान कोड 4455 है।",
    ],
    officialUrl: "https://jeecup.admissions.nic.in/",
    officialLabel: "JEECUP portal",
    officialLabelHi: "JEECUP पोर्टल",
    guide: {
      path: "/blog/how-to-fill-jeecup-2026-application-form-step-by-step",
      label: "How to fill the form, with screenshots",
      pathHi: "/blog/jeecup-form-kaise-bharein-2026-step-by-step",
      labelHi: "फ़ॉर्म भरने की गाइड, स्क्रीनशॉट के साथ",
    },
  },
  // Verified 22 Dec 2026 in the official Information Brochure 2027 (uploaded
  // 30 Nov 2026), p. 2 "परीक्षा कार्यक्रम" and p. 13, section 9(4).
  {
    id: "2026-11-30-jeecup-2027-exam-window",
    category: "exam",
    source: "JEECUP",
    issuedISO: "2026-11-30",
    publishedISO: "2026-12-22",
    expiresISO: "2027-05-15",
    title: "JEECUP 2027 entrance exam between 7 and 15 May 2027",
    titleHi: "JEECUP 2027 की प्रवेश परीक्षा 7 से 15 मई 2027 के बीच",
    body: [
      "The JEECUP 2027 Information Brochure puts the entrance exam for all groups between 7 and 15 May 2027.",
      "Exam shifts and timings will be announced on jeecup.admissions.nic.in. The admit card date has not been announced yet.",
      "It is a computer-based test of 2½ hours: 100 multiple-choice questions, shown in both Hindi and English.",
    ],
    bodyHi: [
      "JEECUP 2027 की सूचना पुस्तिका (Information Brochure) के अनुसार सभी ग्रुपों की प्रवेश परीक्षा 7 से 15 मई 2027 के बीच होगी।",
      "परीक्षा की शिफ्ट और समय jeecup.admissions.nic.in पर बताए जाएँगे। एडमिट कार्ड की तारीख अभी घोषित नहीं हुई है।",
      "यह ढाई घंटे की कंप्यूटर आधारित परीक्षा है: 100 बहुविकल्पीय प्रश्न, हिंदी और अंग्रेज़ी दोनों में।",
    ],
    officialUrl: "https://jeecup.admissions.nic.in/document/final-information-brochure-2027/",
    officialLabel: "Information Brochure 2027",
    officialLabelHi: "सूचना पुस्तिका 2027",
    guide: {
      path: "/jeecup-exam-pattern",
      label: "JEECUP exam pattern",
      pathHi: "/hi/admission",
      labelHi: "प्रवेश की पूरी जानकारी",
    },
  },
];

/** Today's date in India (YYYY-MM-DD). */
export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Current and past notices as of `today`: pinned first, then newest first. */
export function splitNotices(today: string = todayIST(), list: Notice[] = NOTICES): { current: Notice[]; past: Notice[] } {
  const newestFirst = [...list].sort((a, b) => b.issuedISO.localeCompare(a.issuedISO) || a.id.localeCompare(b.id));
  const current = newestFirst
    .filter((n) => !n.expiresISO || n.expiresISO >= today)
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  const past = newestFirst.filter((n) => n.expiresISO !== undefined && n.expiresISO < today);
  return { current, past };
}

/** "2026-12-01" → "1 December 2026". */
export function formatNoticeDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}
