import { PLACEMENT_STATS, formatPlacements } from "@/lib/placement-stats";
import { DATA, PUBLIC_BRANCHES, PUBLIC_SEATS } from "@/lib/data";
import { CLOSED_SESSION, OPEN_SESSION, ENTRANCE_EXAM, INSTITUTE_CODE, JEECUP_REG_CLOSES, JEECUP_EXAM_WINDOW } from "@/lib/admissionSeason";
import { ADDRESS_HI_SHORT, OFFICE_HOURS_HI, branchShortHi, joinHi, toHindiDate } from "@/lib/hindi";

// 29 May 2026 — title/description literals that mention placement
// counts are now interpolated from PLACEMENT_STATS so a TPO XLSX
// refresh updates the SERP snippets on /about, /placements, /alumni,
// /why-bipe automatically.
const _placed = formatPlacements(PLACEMENT_STATS.totalPlacements);
const _recruiters = PLACEMENT_STATS.totalRecruiters;
const _endYear = PLACEMENT_STATS.endYear;

// Hindi pages (Dec 2026) — sourced values for their titles/descriptions,
// so these roll with lib/data.ts and lib/admissionSeason.ts like the
// English ones. Declared before ROUTES: it reads them while initialising.
const _hiFee = PUBLIC_BRANCHES[0]?.fee ?? "";
const _hiBranches = joinHi(PUBLIC_BRANCHES.map((b) => branchShortHi(b.hi)));

export type RouteKey =
  | "home" | "about" | "courses" | "admission" | "apply" | "visit"
  | "contact" | "placements" | "alumni" | "campus" | "fees" | "scholarships"
  | "documents" | "jeecup" | "hostel" | "faculty" | "events"
  | "chairman" | "director" | "principal" | "teaching" | "approvals" | "faq" | "blog" | "grievance"
  | "mandatoryDisclosure" | "aiPolicy" | "notices"
  | "privacy" | "terms" | "antiRagging"
  | "jeecupFromBihar" | "jeecupVsBcece" | "admissionFromBihar"
  | "jeecupCounselling" | "whyBipe" | "aboutAffiliations" | "earlyRegistration"
  | "privateVsGovernment"
  | "polytechnicInJaunpur" | "polytechnicInGhazipur"
  | "polytechnicInBhadohi" | "polytechnicInChandauli"
  | "polytechnicInEasternUp"
  | "governmentPolytechnicEasternUp" | "aidedPolytechnicUp" | "jeecupCutoff2026"
  | "jeecupRegistration" | "jeecupAdmitCard" | "jeecupResult"
  | "jeecupSeatAllotment" | "jeecupDocumentVerification" | "jeecupHelpline"
  | "jeecupSyllabus" | "jeecupPreviousPapers" | "jeecupEligibility"
  | "jeecupExamPattern" | "jeecupAfterResults" | "jeecupRankPredictor"
  | "jeecupRound4"
  | "bteupFamilyId" | "bteupAdmitCard" | "bteupExamDates"
  | "bteupResult" | "bteupFees" | "bteupRegistration"
  | "bteupSyllabus" | "bteupBackPaper" | "bteupGrading"
  | "bteupColleges" | "bteupMigration" | "bteupDuplicateMarksheet"
  | "bteupStudentLogin" | "polytechnicCollegesInVaranasi" | "upPolytechnic"
  // Hindi pages, Dec 2026 (app/(hi)/hi/*) — each the `twin` of an English route.
  | "hiHome" | "hiAdmission" | "hiFees" | "hiCourses" | "hiContact" | "hiApply" | "hiNotices"
  | "hiVaranasiColleges";

// 2026-06-01 — flipped from "https://www.bipevns.org" to apex.
// 2026-09-06 — canonical moved to the .ac.in domain. bipevns.org now
// 301s here; it is NOT retired (api.bipevns.org, the social handle
// "bipevns", and the GSC/Meta verification tags all still use it).
// Vercel's domain config enforces www → apex (308). Every canonical
// URL, sitemap entry, OG URL and Schema @id derives from this
// constant, so the previous www value emitted canonicals that the
// live server immediately redirected — GSC flagged 12 such URLs as
// "Redirect error" because canonicals must resolve to a 200 directly.
// Apex matches what Vercel serves and what users actually land on
// after the redirect.
export const SITE_URL = "https://bipe.ac.in";

export const ROUTES: Record<RouteKey, {
  path: string;
  title: string;
  description: string;
  /**
   * Optional Hindi + English keyword array. Emitted as
   * `<meta name="keywords">` via lib/seo.ts > metadataFor(). Google
   * ignores the keywords tag for ranking, but Yandex, Baidu and
   * some long-tail engines still parse it — and it's free signal for
   * the few routes where mixing Devanagari into the description would
   * clutter the SERP snippet. Reserved for /home, /admission, /jeecup
   * as of May 2026; other routes can stay undefined.
   */
  keywords?: string[];
  /**
   * Optional Cmd-K palette entry. Routes with `quickLink` show up in
   * the empty-query state of the global palette (components/shell/CommandK.tsx).
   *
   * - `label` and `hint` are independent of SEO title/description — they
   *   can be punchier and shorter (route titles often run 60+ chars for
   *   ranking; the palette wants 20-30).
   * - `priority` controls order, ascending (1 = top). Keep priorities
   *   contiguous so re-ordering is just renumbering.
   *
   * Aim for ≤8 quick links; the palette is a curated shortcut surface,
   * not a sitemap. If the list grows past that, prune lowest-priority
   * before adding more.
   */
  quickLink?: { label: string; hint: string; priority: number };
  /**
   * When true, the route is left out of the sitemap and rendered with
   * robots `noindex, follow`. For conversion landing pages we drive
   * traffic to from our own surfaces (sticky bar, homepage banner, blog
   * CTAs) but that must NOT compete in organic search.
   *
   * Set on /early-registration (Jun 2026): GSC "Duplicate, Google chose
   * different canonical than user" showed Google treating that ~2.6k-word
   * campaign page as the canonical over /apply, /fees and /contact —
   * folding three evergreen pages into one seasonal LP. noindex,follow
   * pulls it out of the canonical contest (a noindex URL can't be chosen
   * as canonical for others) while still passing internal link equity.
   */
  noindex?: boolean;
  /**
   * Page language when it is not English. Only the Hindi pages under
   * /hi set it; lib/seo.ts uses it for og:locale and hreflang.
   */
  lang?: "hi-IN";
  /**
   * The same page in the other language. Set on BOTH sides of a pair
   * (home ↔ hiHome). lib/seo.ts then emits en-IN + hi-IN hreflang on
   * both, and lib/langTwins.test.ts checks the pairs agree with the
   * nav's EN/हिं switch (lib/langTwins.ts).
   */
  twin?: RouteKey;
}> = {
  // 30 Nov 2026 · rolled to session 2027-28
  earlyRegistration: {
    path: "/early-registration",
    // Conversion LP, not an organic-search target — see `noindex` above.
    noindex: true,
    title: "Admissions Enquiry · Session 2027-28 · BIPE Varanasi (Code 4455)",
    description: "Enquiries are open for session 2027-28 at BIPE Varanasi via JEECUP 2027, institute code 4455. Leave your details and admissions will call you back.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  home: {
    path: "/",
    twin: "hiHome",
    // CTR rewrite 29 May 2026 · added "& Engineering" to the title
    // to capture "engineering colleges in varanasi" (1,000/mo,
    // current rank #18) alongside the original "polytechnic college
    // in varanasi" (590/mo, rank #12). BIPE's full legal name —
    // "Banaras Institute of Polytechnic & Engineering" — already
    // contains both nouns, so this is not a stretch claim; it's
    // calling the institution what it actually is. Two head queries
    // for the price of one title.
    title: "Polytechnic & Engineering College in Varanasi | BIPE 4455",
    // Description rewritten 29 May 2026 to include "engineering
    // colleges in Varanasi" verbatim (1,000/mo) in addition to the
    // original "polytechnic college in Varanasi". Drops "diploma
    // engineering" boilerplate for a tighter sentence.
    // 3 Sep 2026 · session 2026-27 admission closed, so the cycle status
    // now travels with the branch count — otherwise "4 BTEUP diploma
    // branches" reads as an open offer to anyone landing here in September.
    description: "Top polytechnic & engineering college in Varanasi — AICTE-approved, 4 BTEUP diploma branches, JEECUP 4455. Enquiries open for session 2027-28 via JEECUP 2027.",
    keywords: [
      "BIPE Varanasi",
      "polytechnic in Varanasi",
      "AICTE polytechnic Varanasi",
      "diploma engineering UP",
      "JEECUP code 4455",
      "BTEUP polytechnic",
      "बीआईपीई वाराणसी",
      "वाराणसी पॉलिटेक्निक",
      "JEECUP 2027",
      "पॉलिटेक्निक एडमिशन 2027",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  about: {
    path: "/about",
    // CTR rewrite 29 May 2026 v2 · added AICTE Permanent ID
    // upfront in the title — for institutional / verification
    // queries (parents Google-ing to verify the institute is real
    // before applying), the AICTE permanent ID is the single
    // strongest trust signal. Beats year-of-establishment + raw
    // placement count for a hesitant clicker. Previous 26 May
    // version kept the establishment date; this version moves it
    // into the description to make room for the AICTE ID.
    title: `About BIPE Varanasi · AICTE 1-488233171 · ${_placed} Placements`,
    description: `BIPE Varanasi — est. 2010 · 6-acre Phoolpur campus · AICTE Permanent ID 1-488233171 · BTEUP 4455 · ${_placed} alumni at Mahindra, Tata Steel, BEL, Indian Railways.`,
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  courses: {
    path: "/courses",
    twin: "hiCourses",
    // CTR rewrite 29 May 2026 · "polytechnic course" (18,100/mo) is
    // the highest-volume query this page can credibly target — was
    // missed by the previous "Diploma Courses" framing. New title
    // leads with the literal phrase. "Diploma courses" stays in the
    // description for the 5,400/mo "what is polytechnic courses"
    // cluster too.
    title: "Polytechnic Courses in Varanasi · 4 BTEUP Branches | BIPE",
    description: "Polytechnic courses at BIPE Varanasi, session 2027-28 — 4 BTEUP branches: Civil, CSE, Electrical, Mechanical (Production). 2026-27 AFRC tuition ₹30,150/year.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  admission: {
    path: "/admission",
    twin: "hiAdmission",
    // CTR rewrite 29 May 2026 · "polytechnic admission" (14,800/mo)
    // is the dominant transactional query this page should win. The
    // earlier title compressed straight to "Admission 2026-27" which
    // matched brand searchers but missed everyone typing "polytechnic
    // admission [year]". Lead with the literal phrase + keep the
    // JEECUP date anchor in the tail for the engaged-funnel reader.
    title: "Polytechnic Admission 2027-28 · JEECUP 2027 | BIPE Varanasi",
    description: "Polytechnic admission at BIPE Varanasi for session 2027-28 is through JEECUP 2027 (UPJEE Polytechnic), institute code 4455. Enquire now — we call within 24 hrs.",
    keywords: [
      "JEECUP 2027 admission",
      "polytechnic admission 2027-28",
      "polytechnic admission Varanasi",
      "BIPE admission 2027-28",
      "UPJEE Polytechnic 4455",
      "पॉलिटेक्निक एडमिशन 2027",
      "बीआईपीई एडमिशन 2027",
      "JEECUP फॉर्म कैसे भरें",
      "वाराणसी पॉलिटेक्निक एडमिशन",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  apply: {
    path: "/apply",
    twin: "hiApply",
    // CTR rewrite 26 May 2026 · "4-step form" stale (Siddharth flattened
    // to single-step in commit cedbe1a). Lead with "Free Application" —
    // power word that lifts CTR on transactional intent. Hindi support
    // signal kept because primary audience is Hindi-medium.
    title: "BIPE Admission Enquiry 2027-28 · JEECUP 4455 · हिंदी",
    description: "Enquire for BIPE admission, session 2027-28 (JEECUP 2027, code 4455) · free · 5 min. Counsellor call within 24 hrs. हिंदी / English WhatsApp +91-7310077788.",
    quickLink: { label: "Enquire for 2027-28", hint: "Next-session enquiry · 5 minutes", priority: 1 },
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  visit: {
    path: "/visit",
    // CTR rewrite 26 May 2026 · concrete distance + travel time as the
    // two strongest signals for "polytechnic visit Varanasi" intent.
    // 28 May 2026 · dropped the "free shuttle" framing — BIPE does not
    // run a free shuttle service; replaced with the honest ~35-min
    // auto / app-cab from Cantt anchor.
    title: "Visit BIPE Phoolpur · 14 km from Varanasi Cantt · ~35 min",
    description: "Book a free BIPE campus visit before JEECUP 2027 · 14 km from Varanasi Cantt · ~35 min by auto or app-cab. See the 120-PC lab, hostel, workshops. No pressure.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  contact: {
    path: "/contact",
    twin: "hiContact",
    // CTR rewrite 26 May 2026 · lead with phone (most-searched contact
    // signal) instead of generic "Phone, Email, Address" label.
    title: "Contact BIPE Varanasi · +91-9415202879 · info@bipe.ac.in",
    description: "Call BIPE for session 2027-28 enquiries: +91-9415202879 · WhatsApp: +91-7310077788 · info@bipe.ac.in · Gajokhar, Phoolpur, Varanasi 221206. हिंदी / English.",
    quickLink: { label: "Contact", hint: "Phone · WhatsApp · address", priority: 6 },
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  placements: {
    path: "/placements",
    // CTR rewrite 26 May 2026 · bumped to 1,363 per Siddharth's content
    // review (commit 065693f). Lead with recruiter names — those are
    // the brand-recognition CTR boosters for "polytechnic placements UP"
    // search intent.
    //
    // DO NOT REMOVE RECRUITER NAMES FROM THIS LINE. On 3 Sep 2026 these
    // names were swapped out on the theory that a company absent from
    // lib/alumni-manifest.json was unsupported. The owner overruled it:
    // "Do not remove recruiters. the alumnus list doesn't contain all
    // our alumni." The manifest is a PARTIAL record, so absence from it
    // is not evidence of anything, and this line was restored verbatim.
    // If a name here looks unsupported, ask the office — do not infer
    // from the manifest. See memory project-recruiter-claim-sources.
    // (2 Dec 2026: to fit 60 characters the placement count moved to the
    // description's first words; all three recruiter names stay here.)
    title: "Polytechnic Placements UP · Mahindra, Tata Steel, BEL | BIPE",
    description: `${_placed} BIPE placements at Mahindra, Tata Steel, BEL, Indian Railways, Amul, Mother Dairy, UPPCL, Ola Electric. 2,200+ alumni network.`,
    quickLink: { label: "Placements", hint: `${_placed} placements`, priority: 4 },
  },
  alumni: {
    path: "/alumni",
    // CTR rewrite 26 May 2026 · bumped to current published numbers
    // (commit 065693f). "123 with photos" was internal-data styling
    // unsearched by users — replaced with "44 Recruiters" CTR anchor.
    title: `BIPE Alumni · 2,200+ Network · ${_placed} Placed at ${_recruiters} Recruiters`,
    description: `Browse 2,200+ BIPE alumni · ${_placed} verified placements at ${_recruiters} recruiters (${PLACEMENT_STATS.startYear}–${_endYear}). Mahindra, Tata Steel, BEL, Indian Railways. Filter by branch.`,
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  campus: {
    path: "/campus",
    // CTR rewrite 28 May 2026 · v2 dropped a pilot-plant claim from
    // title + description after a content honesty audit confirmed BIPE
    // does not operate one. Replaced with the chemistry / hydraulics
    // labs, which DO exist on campus. Other specifics (120-PC,
    // mechanical workshop, library, hostel) are unchanged and still
    // outperform a generic "Six acres" framing.
    title: "BIPE Campus · 6-Acre Phoolpur · 120-PC Lab, Workshop, Hostel",
    description: "BIPE's six-acre campus in Phoolpur, Varanasi: 120-PC lab, mechanical workshop, chemistry, hydraulics & electrical labs, 8,428-volume library, boys' hostel.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  fees: {
    path: "/fees",
    twin: "hiFees",
    // Year modifier "2026-27" added to capture the seasonal query —
    // May 2026 keyword audit P1 #8. Fees are per academic year, so
    // "2026-27" matches the cycle better than bare "2026".
    title: "Polytechnic Fees 2027-28 · AFRC · No Capitation | BIPE",
    description: "BIPE polytechnic fees 2027-28 are AFRC-regulated · 2026-27 tuition ₹30,150/year · No capitation, no hidden charges · Receipts for every payment · Hostel extra.",
    quickLink: { label: "Fees & scholarships", hint: "2026-27 AFRC ₹30,150/year", priority: 2 },
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  scholarships: {
    path: "/scholarships",
    // CTR rewrite 29 May 2026 · lead with "Polytechnic Scholarship"
    // (multi-cluster query: "polytechnic scholarship", "UP polytechnic
    // scholarship" both have decent volume that this page targets).
    // The old "up to ₹19,000/year" anchor was kept purely as a CTR
    // lifter and was never sourced — it also undercut this page's own
    // content, which reimburses the full ₹30,150 tuition for SC/ST.
    title: "Polytechnic Scholarship UP: Post-Matric Reimbursement | BIPE",
    description: "Polytechnic scholarship at BIPE Varanasi: UP Post-Matric reimburses SC/ST tuition in full, OBC/Minority/EWS in part (income <₹2L). Net cost can be ₹4-10k/yr.",
  },
  documents: {
    path: "/documents",
    // CTR rewrite 26 May 2026 · "Full Checklist" + year + JEECUP context.
    title: "Documents for BIPE Admission · Full Checklist · JEECUP 4455",
    description: "BIPE admission document checklist: Class 10 marksheet, JEECUP rank card, Aadhaar, caste/income/EWS certificates, passport photos, transfer + character.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  jeecup: {
    path: "/jeecup",
    // Year modifier "2026" in title + description — the May 2026
    // keyword audit caught that the page targeted "JEECUP guidance"
    // but missed the highest-volume query of the year ("JEECUP 2026").
    // CTR refresh 29 May 2026 · added "Complete Guide" + "2026
    // Exam Dates" to lift CTR on the procedural-intent searcher
    // who needs to verify the page covers their stage of the funnel.
    title: "JEECUP 2027 Complete Guide · 6-Step Counselling | BIPE 4455",
    description: "JEECUP 2027 guide for session 2027-28 — application, exam, rank, counselling rounds, seat allotment, reporting at BIPE 4455. Registration open till 20 Apr 2027.",
    keywords: [
      "JEECUP 2027",
      "JEECUP application 2027",
      "JEECUP counselling 2027",
      "JEECUP institute code 4455",
      "JEECUP eligibility",
      "JEECUP rank",
      "JEECUP काउंसलिंग गाइड",
      "JEECUP फॉर्म कैसे भरें",
      "पॉलिटेक्निक एडमिशन 2027",
      "BIPE 4455 JEECUP",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  hostel: {
    path: "/hostel",
    // Phase 1.5 (May 2026): added "Hostels in Varanasi" head term —
    // 3,600/mo, currently SHEAT and other competitors rank weakly
    // and BIPE has a real on-campus hostel that's unclaimed by this
    // generic query. Title now captures three nested intents:
    //   - "hostels in Varanasi" (3,600/mo discovery)
    //   - "polytechnic with hostel in UP" (P1 audit, regional intent)
    //   - "BIPE hostel" (validation queries)
    title: "Hostels in Varanasi · Polytechnic Boys' Hostel | BIPE",
    description: "Looking for hostels in Varanasi? BIPE Phoolpur has an on-campus boys' hostel — furnished rooms, mess, Wi-Fi, study halls, resident warden, 24×7 security.",
    quickLink: { label: "Hostel", hint: "On-campus boys hostel", priority: 5 },
  },
  faculty: {
    path: "/faculty",
    title: "Faculty · 40 BTEUP-recognised mentors · 1:20 ratio | BIPE",
    description: "40 BTEUP-recognised faculty across four engineering departments. 1:20 mentor ratio with periodic home visits. AICTE FDP-trained, OBE-aligned pedagogy.",
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  events: {
    path: "/events",
    // CTR rewrite 26 May 2026 · year + category specifics > "News & Events".
    // 2 Dec 2026 · the page lists the Feb 2027 fests, so "2026" read as last year's calendar.
    title: "BIPE Events 2026-27 · Fests, Sports, Placement Drives",
    description: "BIPE Phoolpur's 2026-27 calendar: the February fests (Utkarsh, Technofest, Spardha), placement drives, workshops, open houses and JEECUP 2027 guidance.",
  },
  chairman: {
    path: "/chairman",
    title: "Chairman's Message — Dr. Chandrika Rai, IPS (Retd.) | BIPE",
    description: "From Pantnagar Agriculture University to the IPS to founding Purwanchal Educational Trust — Dr. Chandrika Rai's note to every BIPE family.",
  },
  // Director — appointed 3 August 2026. Like the Principal entry below,
  // the name here MUST stay in sync with the single canonical source
  // (DIRECTOR in lib/leadership.ts). Do not retype the name in more
  // files — the May 2026 SERP audit caught Google surfacing a stale
  // leadership name from a drifted title string.
  director: {
    path: "/director",
    title: "Director's Message — Prof. S. P. Tewari | BIPE",
    description: "Prof. (Dr.) S. P. Tewari — 38 years teaching at IIT (BHU) Varanasi — is BIPE's Director. His message to every student and parent who chooses a diploma.",
  },
  principal: {
    path: "/principal",
    // Principal name MUST stay in sync with lib/faculty.ts (where the
    // Principal record's name field is the canonical source). The May
    // 2026 SERP audit caught Google surfacing a stale "Dr. R. K. Sharma"
    // from a previous incarnation of this title — drift between this
    // string and faculty.ts is what created the AI-Overview confusion.
    title: "Principal's Message — Rahul Srivastava | BIPE",
    description: "A note from Rahul Srivastava, BIPE's Principal — M.Tech, 13 years teaching, GATE-qualified — what every family can expect from three years here.",
  },
  teaching: {
    path: "/teaching",
    title: "Teaching & Learning · OBE + AI-augmented pedagogy | BIPE",
    description: "Outcome-Based Education aligned to AICTE 2024-27. Diagnostic, formative, summative assessment. AI-augmented with Claude. Faculty-led, human-first.",
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  approvals: {
    path: "/approvals",
    // Year modifier "2026-27" added — May 2026 keyword audit P1 #8.
    // Phase 1.5 (May 2026): title now leads with "BTE UP Affiliated"
    // to capture the validation-intent query cluster (`bte up
    // affiliated polytechnic varanasi`, `bteup affiliated polytechnic`,
    // `polytechnic colleges affiliated to bteup`) — small monthly
    // volumes but every searcher is a hot lead checking affiliation.
    title: "BTE UP Affiliated Polytechnic · Approvals 2026-27 | BIPE",
    description: "AICTE ID 1-488233171 · EoA 2026-27 dated 16 Mar 2026. BTEUP-affiliated under JEECUP 4455. AISHE-registered with the Department of Higher Education.",
  },
  faq: {
    path: "/faq",
    title: "FAQ · Admissions, Fees, Career, Campus | BIPE",
    description: "Common questions about admission, fees, scholarships, hostels, mentorship and life at BIPE.",
  },
  blog: {
    path: "/blog",
    title: "BIPE Blog — Admissions, Campus & Career Updates | Varanasi",
    description: "Stories, advice, and updates from BIPE — for diploma students and families across UP and Bihar.",
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  grievance: {
    path: "/grievance",
    title: "Grievance Redressal · 5 statutory committees | BIPE",
    description: "Grievance Redressal Cell, Anti-Ragging, POSH Internal Committee, SC/ST Committee and PWD Cell — confidential handling per AICTE, UGC, POSH 2013, RPWD 2016.",
  },
  mandatoryDisclosure: {
    path: "/mandatory-disclosure",
    title: "Mandatory Disclosure 2026-27 · AICTE Annexure-18 | BIPE",
    description: "AICTE-mandated public disclosure: institute, governance, programmes, faculty, fees, infrastructure, committees and approvals. 2026-27 cycle.",
  },
  aiPolicy: {
    path: "/ai-policy",
    title: "Responsible AI in Teaching · BIPE Policy",
    description: "How BIPE uses Claude and other AI tools to augment — never replace — faculty. Five published principles, reviewed annually by the academic council.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy · DPDP-aligned | BIPE",
    description: "How BIPE collects, processes, stores and protects personal data of applicants, students, parents and staff. Aligned with the DPDP Act 2023.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Use — bipe.ac.in | BIPE Varanasi",
    description: "Terms governing the use of bipe.ac.in and BIPE digital services. Includes IT Rules 2021 grievance officer details.",
  },
  antiRagging: {
    path: "/anti-ragging",
    title: "Anti-Ragging Pledge & Committee | BIPE",
    description: "Zero-tolerance anti-ragging at BIPE. Committee composition, complaint flow, UGC anti-ragging portal link and Supreme-Court-mandated undertaking.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupFromBihar: {
    path: "/jeecup-from-bihar",
    title: "JEECUP from Bihar 2027 · Apply to BIPE Varanasi (Code 4455)",
    description: "Bihar students: join BIPE Varanasi for session 2027-28 via JEECUP 2027 in the open / general category — no UP domicile needed. For Patna, Gaya, Buxar, Kaimur.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupVsBcece: {
    path: "/jeecup-vs-bcece",
    title: "JEECUP vs BCECE 2027 · Which Exam for Bihar Students? | BIPE",
    description: "JEECUP 2027 or BCECE for a Bihar student? Compare eligibility, difficulty, seats, fees, counselling — and the route to BIPE 4455 in the open / general category.",
  },
  // 30 Nov 2026 · rolled to session 2027-28
  admissionFromBihar: {
    path: "/admission-from-bihar",
    title: "Admission from Bihar · Documents, equivalency, hostel | BIPE",
    description: "Bihar students applying to BIPE for session 2027-28 — Bihar Board/CBSE equivalency, residence & caste certificates, hostel, travel from Patna, Ara, Buxar.",
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  aboutAffiliations: {
    path: "/about/affiliations",
    // Phase 1.5 (May 2026): consolidated single source for the
    // validation-intent query cluster around institute affiliation:
    //   bte up affiliated polytechnic varanasi          ~20 / mo
    //   bteup affiliated polytechnic                    ~20 / mo
    //   polytechnic colleges affiliated to bteup        ~10 / mo
    //   aicte approved polytechnic varanasi             ~10 / mo
    // Tiny volumes, but every searcher is a high-conversion lead
    // checking affiliation before applying. /approvals exists too,
    // but is structured around verify-on-portal CTAs; this page
    // is a flatter "here's everything we're affiliated with, with
    // names, codes, and portal links" reference.
    title: "Affiliations & Approvals · BTE UP, AICTE, AISHE | BIPE 4455",
    description: "Full list of BIPE's affiliations — BTE UP, AICTE 1-488233171, JEECUP 4455, AISHE, AFRC tuition. Every claim verifiable on government portals.",
    keywords: [
      "BTE UP affiliated polytechnic Varanasi",
      "BTEUP affiliated polytechnic",
      "polytechnic colleges affiliated to BTEUP",
      "AICTE approved polytechnic Varanasi",
      "BIPE affiliations",
      "JEECUP 4455 institute",
      "बीआईपीई affiliations",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  whyBipe: {
    path: "/why-bipe",
    // Repositioned 25 May 2026 from "BIPE vs local private polytechnics"
    // (which gave smaller competitors free brand exposure inside BIPE's
    // own funnel) to a category-leader brand page. BIPE has led private
    // polytechnic admissions in Varanasi for 6+ consecutive years; the
    // page now asserts that position via evidence rather than comparing
    // down. The actual competitive set — government & aided polytechnics
    // — lives on /private-vs-government-polytechnic.
    //
    // Keyword cluster targeted here: the "best / top / private polytechnic
    // in Varanasi" head queries (≈110/mo combined per Semrush) plus the
    // long-tail BIPE-brand queries that surface in GSC. Dropped all
    // "BIPE vs [named competitor]" keywords — those compete for a tiny
    // volume cluster and leak SERP exposure to competitors.
    // CTR refresh 29 May 2026 · leading with "Best Private
    // Polytechnic in Varanasi" claims the keyword cluster directly
    // (~110/mo total: best/top/private polytechnic in varanasi) and
    // sets up a credible click — the page itself substantiates the
    // claim with 16-year track record + verified placements.
    // "Placed" read as 1,363 people; the figure counts placements (selections).
    title: `Best Private Polytechnic Varanasi · ${_placed} Placements | BIPE`,
    description: `Why UP and Bihar families choose BIPE, the leading private polytechnic in Varanasi since 2010: AICTE, BTEUP, 2026-27 AFRC ₹30,150/yr, ${_placed} placements, hostel.`,
    keywords: [
      "best polytechnic college in Varanasi",
      "top polytechnic college in Varanasi",
      "private polytechnic college in Varanasi",
      "BIPE Varanasi admission 2027-28",
      "BIPE Phoolpur polytechnic",
      "polytechnic with hostel in Varanasi",
      "AICTE approved polytechnic Varanasi",
      "JEECUP 4455 polytechnic",
      "वाराणसी का सबसे अच्छा पॉलिटेक्निक",
    ],
  },
  // ─── Eastern UP catchment landing pages (Phase 3 · 26 May 2026) ────
  //
  // Six geo-targeted landing pages capturing "polytechnic in [town]"
  // intent across BIPE's Tier-1/Tier-2 Eastern UP catchment. Inspired
  // by BITE's /colleges-in-[town] programmatic SEO pattern but
  // sharpened for polytechnic-admission decision-stage searchers.
  // Each page renders ~1,500-2,000 words via the shared
  // CatchmentTemplate component reading from lib/catchments.ts.
  // FAQPage + BreadcrumbList JSON-LD emitted per page.
  //
  // 2 Dec 2026 · eight of the twelve district pages (Mirzapur, Azamgarh,
  // Mau, Ballia, Sonbhadra, Sultanpur, Pratapgarh, Gorakhpur) were folded
  // into /polytechnic-in-eastern-up: 0–8 Search Console impressions each
  // over Sep–Nov, left "discovered – not indexed". Their addresses 308 to
  // the matching section (next.config.ts). The four below keep their pages.
  polytechnicInEasternUp: {
    path: "/polytechnic-in-eastern-up",
    title: "Polytechnic in Eastern UP · BIPE Varanasi, JEECUP 4455",
    description: "Polytechnic for students from Mirzapur, Azamgarh, Mau, Ballia, Gorakhpur and 7 more districts: distance, route, hostel. BIPE Varanasi, JEECUP code 4455.",
    keywords: [
      "polytechnic in eastern UP",
      "polytechnic near Mirzapur",
      "polytechnic for Azamgarh students",
      "polytechnic Mau",
      "polytechnic Ballia",
      "polytechnic Gorakhpur",
      "polytechnic Sultanpur",
      "polytechnic Pratapgarh",
      "polytechnic Sonbhadra",
      "पूर्वांचल पॉलिटेक्निक",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  polytechnicInJaunpur: {
    path: "/polytechnic-in-jaunpur",
    title: "Polytechnic in Jaunpur · BIPE Varanasi · 55 km, JEECUP 4455",
    description: "Polytechnic for Jaunpur students — BIPE Phoolpur 55 km via NH-19. 4 BTEUP branches, hostel, JEECUP 4455. Enquire for 2027-28 · 2026-27 AFRC ₹30,150/year.",
    keywords: [
      "polytechnic in Jaunpur",
      "diploma college Jaunpur",
      "BIPE Jaunpur",
      "polytechnic near Jaunpur",
      "best polytechnic Jaunpur",
      "जौनपुर पॉलिटेक्निक",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  polytechnicInGhazipur: {
    path: "/polytechnic-in-ghazipur",
    title: "Polytechnic in Ghazipur · BIPE Varanasi · 80 km, JEECUP 4455",
    description: "Polytechnic for Ghazipur students — BIPE Phoolpur 80 km via NH-29. 4 BTEUP branches. Hostel on campus. Enquire for 2027-28 · 2026-27 AFRC ₹30,150/year.",
    keywords: [
      "polytechnic in Ghazipur",
      "diploma college Ghazipur",
      "BIPE Ghazipur",
      "polytechnic near Ghazipur",
      "Mechanical diploma Ghazipur",
      "ग़ाज़ीपुर पॉलिटेक्निक",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  polytechnicInBhadohi: {
    path: "/polytechnic-in-bhadohi",
    title: "Polytechnic in Bhadohi · BIPE Varanasi · 50 km, JEECUP 4455",
    description: "Polytechnic for Bhadohi — BIPE Phoolpur 50 km via NH-19. Mechanical & Civil for carpet-belt and farming families. 2027-28 enquiries · 2026-27 AFRC ₹30,150/yr.",
    keywords: [
      "polytechnic in Bhadohi",
      "diploma college Bhadohi",
      "BIPE Bhadohi",
      "polytechnic near Bhadohi",
      "Mechanical diploma carpet industry",
      "भदोही पॉलिटेक्निक",
    ],
  },
  // ─── Phase 4 catchment expansion · 26 May 2026 ────────────────────
  // Two more Eastern UP catchments added to extend the programmatic-
  // SEO surface across the broader BIPE catchment. Chandauli is the
  // closest neighbour (40 km, DDU-railway-hub culture); Ballia is the
  // far-east defence-recruit district (150 km, hostel-essential).
  // 30 Nov 2026 · rolled to session 2027-28
  polytechnicInChandauli: {
    path: "/polytechnic-in-chandauli",
    title: "Polytechnic in Chandauli · BIPE Varanasi 40 km · JEECUP 4455",
    description: "Polytechnic for Chandauli — BIPE Phoolpur 40 km via NH-7. DDU Junction commute. Mechanical for Railways RRB JE. 2027-28 enquiries · 2026-27 AFRC ₹30,150/yr.",
    keywords: [
      "polytechnic in Chandauli",
      "diploma college Chandauli",
      "BIPE Chandauli",
      "polytechnic near Chandauli",
      "RRB JE Chandauli polytechnic",
      "DDU railway polytechnic diploma",
      "चंदौली पॉलिटेक्निक",
    ],
  },

  // ─── Phase 4b · 4 more catchments (26 May 2026) ────────────────
  // Extends programmatic-SEO coverage to the wider Eastern UP + Awadh
  // belt: Sonbhadra (Vindhya industrial), Sultanpur + Pratapgarh
  // (Awadh region, hostel-dependent), Gorakhpur (far east, large city).

  // ─── Government / aided polytechnic comparison cluster (Commit 3) ───
  //
  // Three pages targeting the government-polytechnic search-intent
  // cluster (rural Eastern UP families typically search "government
  // polytechnic [town]" first). BIPE intercepts these searchers with
  // honest comparison content, captures impressions on a high-volume
  // keyword cluster, and routes qualified traffic through the
  // private-vs-government framework.
  // 30 Nov 2026 · rolled to session 2027-28
  governmentPolytechnicEasternUp: {
    path: "/government-polytechnic-in-eastern-up",
    title: "Government Polytechnic in Eastern UP · List for 2027 | BIPE",
    description: "Every government polytechnic in Eastern UP — Varanasi, Jaunpur, Mirzapur, Ghazipur, Azamgarh. Capacity, branches, cutoffs, fees — vs BIPE, for JEECUP 2027.",
    keywords: [
      "government polytechnic in Eastern UP",
      "government polytechnic Varanasi",
      "government polytechnic Jaunpur",
      "government polytechnic Mirzapur",
      "government polytechnic Ghazipur",
      "government polytechnic Azamgarh",
      "list of government polytechnic UP",
      "government polytechnic admission 2027",
      "BTEUP government college list",
      "Government Polytechnic Kuru Pindra",
      "सरकारी पॉलिटेक्निक पूर्वी UP",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  aidedPolytechnicUp: {
    path: "/aided-polytechnic-uttar-pradesh",
    title: "Aided Polytechnic UP · 19 Institutes, Govt vs Private | BIPE",
    description: "Aided polytechnic in UP — 19 institutes, govt-funded privately managed. Lower fees, JEECUP-based. How aided compares with government + BIPE. For JEECUP 2027.",
    keywords: [
      "aided polytechnic UP",
      "aided polytechnic colleges in UP",
      "aided vs government polytechnic",
      "aided vs private polytechnic",
      "list of aided polytechnic UP",
      "aided polytechnic admission 2027",
      "BTEUP aided institute",
      "fee structure aided polytechnic",
      "अनुदानित पॉलिटेक्निक UP",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  jeecupCutoff2026: {
    path: "/jeecup-cutoff-2026-bipe-vs-government",
    title: "JEECUP 2026 Cutoff · Govt vs BIPE · Branch Closing Ranks",
    description: "JEECUP 2026 cutoff guide — branch-wise closing ranks at Eastern UP govt polytechnics (Jaunpur ~16k, Mirzapur ~18-25k) vs BIPE. Your best guide for JEECUP 2027.",
    keywords: [
      "JEECUP cutoff 2026",
      "JEECUP 2026 closing rank",
      "JEECUP expected cutoff 2027",
      "UP polytechnic cutoff government",
      "JEECUP government polytechnic cutoff",
      "BIPE JEECUP rank",
      "JEECUP Eastern UP cutoff",
      "JEECUP Jaunpur cutoff",
      "JEECUP Mirzapur cutoff",
      "JEECUP कटऑफ 2026",
      "JEECUP 2027 अनुमानित कटऑफ",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  privateVsGovernment: {
    path: "/private-vs-government-polytechnic",
    // Phase 2 of the 25 May 2026 repositioning. /why-bipe became a
    // category-leader brand page; this is the comparison surface that
    // addresses the REAL competitive set for BIPE — government and
    // aided polytechnics, not other private institutes. Keyword cluster
    // here is materially larger: "government vs private polytechnic",
    // "is private polytechnic worth the fees", "government polytechnic
    // Varanasi admission" (intercept the comparison searchers), plus
    // Hindi variants. FAQPage schema baked in for rich-result eligibility.
    title: "Private vs Government Polytechnic Varanasi 2027-28 | BIPE",
    description: "Choosing for 2027-28? Government Polytechnic Varanasi (₹12k-22k/yr) vs BIPE (2026-27 AFRC ₹30,150/yr) — same BTEUP diploma & JE eligibility; where the gap goes.",
    keywords: [
      "private vs government polytechnic",
      "government vs private polytechnic",
      "private vs government polytechnic 2027",
      "is private polytechnic worth it",
      "private polytechnic worth the fees",
      "government polytechnic Varanasi admission",
      "BIPE vs government polytechnic",
      "BTEUP government college vs private",
      "polytechnic fees government vs private",
      "सरकारी पॉलिटेक्निक vs प्राइवेट",
      "प्राइवेट पॉलिटेक्निक worth the fees",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupCounselling: {
    path: "/jeecup-counselling",
    // Highest-volume keyword in BIPE's universe per Semrush —
    // 18,100 monthly searches, competition 0.01, CPC ₹0.43. Not
    // ranking at all today. Dedicated page added May 2026 to
    // capture the head term while /jeecup remains the broader
    // 6-step guidance hub.
    // CTR refresh 29 May 2026 · added "Step-by-Step" — power phrase
    // that lifts CTR on procedural queries, lifts the snippet over
    // the generic ".gov.in" results that rank around it.
    title: "JEECUP Counselling 2027 · Choice Filling Guide | BIPE 4455",
    description: "JEECUP counselling step-by-step for session 2027-28 — rounds, choice filling, documents, seat allotment, reporting, based on the 2026 cycle. BIPE code 4455.",
    quickLink: { label: "JEECUP counselling 2027", hint: "Rounds · choice filling", priority: 3 },
    keywords: [
      "JEECUP counselling 2027",
      "JEECUP counselling rounds",
      "JEECUP choice filling",
      "JEECUP seat allotment",
      "JEECUP 4455 BIPE",
      "JEECUP काउंसलिंग 2027",
      "JEECUP काउंसलिंग गाइड",
    ],
  },

  // ─────────────────────────────────────────────────────────────────
  // Phase 2 · JEECUP 2026 Resources hub (May 2026)
  //
  // Six procedural pages built from a shared template +
  // lib/jeecup-resources.ts data file. Each targets a distinct
  // high-volume procedural keyword cluster around JEECUP 2026 that
  // /jeecup (the 6-step guidance hub) cannot serve at sufficient
  // depth without becoming an unreadable wall of text.
  // ─────────────────────────────────────────────────────────────────
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  jeecupRegistration: {
    path: "/jeecup-registration",
    title: "JEECUP Registration 2027 · Step-by-Step Guide | BIPE 4455",
    description: "JEECUP 2027 registration guide — how the online form at jeecup.admissions.nic.in works: fee, documents, common errors. Open 1 Dec 2026 – 20 Apr 2027. BIPE 4455.",
    keywords: [
      "JEECUP registration",
      "JEECUP online registration",
      "JEECUP 2027 application form",
      "JEECUP form fill kaise kare",
      "UPJEE Polytechnic registration",
      "JEECUP रजिस्ट्रेशन 2027",
      "JEECUP फॉर्म कैसे भरें",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupAdmitCard: {
    path: "/jeecup-admit-card",
    title: "JEECUP Admit Card 2027 · How to Download | BIPE 4455",
    description: "JEECUP 2027 admit card — how to download from jeecup.admissions.nic.in, verify details and fix common login errors. Exam 7–15 May 2027. BIPE 4455.",
    keywords: [
      "JEECUP admit card",
      "JEECUP admit card 2027",
      "JEECUP admit card download",
      "JEECUP hall ticket",
      "UPJEE admit card",
      "JEECUP एडमिट कार्ड 2027",
      "JEECUP admit card kaise download kare",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupResult: {
    path: "/jeecup-result",
    title: "JEECUP Result 2027 · Rank Card + Next Steps | BIPE 4455",
    description: "JEECUP 2027 result — how to check your rank at jeecup.admissions.nic.in, download the rank card and plan counselling for session 2027-28 at BIPE 4455.",
    keywords: [
      "JEECUP result",
      "JEECUP result 2027",
      "JEECUP rank card download",
      "JEECUP 2027 marks",
      "JEECUP merit list",
      "JEECUP रिजल्ट 2027",
      "JEECUP result kaise check kare",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupRankPredictor: {
    path: "/jeecup-rank-predictor",
    title: "JEECUP Rank Predictor 2027 · Rank vs College | BIPE 4455",
    description: "JEECUP 2027 rank guide — what each rank band realistically opens, plus BIPE 4455's filed closing ranks (CSE 1,68,929 · Mechanical · Electrical · Civil).",
    keywords: [
      "JEECUP rank predictor",
      "JEECUP rank predictor 2027",
      "JEECUP rank wise college",
      "JEECUP marks vs rank",
      "JEECUP college predictor",
      "JEECUP rank for BIPE",
      "JEECUP 2027 expected rank",
      "JEECUP rank kitni honi chahiye",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  // 2 Dec 2026 · shortened to ≤60/≤160
  jeecupRound4: {
    path: "/jeecup-round-4-2026",
    title: "JEECUP Round 4 2026 · Phase 2, All States incl. Bihar | BIPE",
    description: "JEECUP 2026 Round 4 (Phase 2) — opened to other-state candidates (Bihar, Jharkhand, MP) and anyone who missed Rounds 1–3. A 2026 record to plan JEECUP 2027 by.",
    keywords: [
      "JEECUP round 4",
      "JEECUP round 4 2026",
      "JEECUP round 4 2027",
      "JEECUP round 4 eligibility",
      "JEECUP round 4 other state",
      "JEECUP phase 2 counselling",
      "JEECUP round 4 choice filling",
      "JEECUP counselling for Bihar students",
      "JEECUP round 4 date",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupSeatAllotment: {
    path: "/jeecup-seat-allotment",
    title: "JEECUP Seat Allotment 2027 · How to Check | BIPE 4455",
    description: "JEECUP seat allotment for session 2027-28 — how rounds work, how to check allotment, freeze / float / withdraw explained, based on the 2026 cycle. BIPE 4455.",
    keywords: [
      "JEECUP seat allotment",
      "JEECUP seat allotment result",
      "JEECUP seat allotment 2027",
      "JEECUP online counselling",
      "JEECUP round 1 allotment",
      "JEECUP काउंसलिंग सीट अलॉटमेंट",
      "JEECUP seat allotment kaise check kare",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupDocumentVerification: {
    path: "/jeecup-document-verification-checklist",
    title: "JEECUP Document Verification 2027 · Checklist | BIPE 4455",
    description: "Document checklist for JEECUP 2027 reporting at BIPE Phoolpur (session 2027-28) — originals, photocopies, certificates, what to do if a document is delayed.",
    keywords: [
      "JEECUP document",
      "JEECUP document verification",
      "JEECUP document verification 2027",
      "JEECUP documents required",
      "JEECUP reporting documents",
      "JEECUP काउंसलिंग के लिए डॉक्यूमेंट",
      "JEECUP seat reporting checklist",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupHelpline: {
    path: "/jeecup-helpline-contact",
    title: "JEECUP Helpline 2027 · Official Contact + Email | BIPE 4455",
    description: "JEECUP helpline for 2027 aspirants — official phone and email as last published, for registration, admit card, result and counselling issues. Plus BIPE support.",
    keywords: [
      "JEECUP helpline",
      "JEECUP helpline number",
      "JEECUP helpline 2027",
      "JEECUP contact",
      "JEECUP customer care",
      "JEECUP support",
      "JEECUP हेल्पलाइन नंबर",
      "UPJEE Polytechnic helpline",
    ],
  },

  // ─────────────────────────────────────────────────────────────────
  // Phase 5 expansion · May 2026 · JEECUP keyword-gap fill
  // Five additional procedural pages targeting JEECUP search clusters
  // not covered by Phase 2 batch — highest-volume gaps first.
  // ─────────────────────────────────────────────────────────────────
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupSyllabus: {
    path: "/jeecup-syllabus",
    // CTR rewrite 29 May 2026 · the page targeted only "JEECUP
    // syllabus" but the actual user query distribution leans toward
    // the broader "polytechnic syllabus" (3,600/mo) cluster too —
    // searchers don't know JEECUP is what they need until they read
    // a result that mentions both. Title and description now cover
    // both clusters.
    title: "JEECUP Syllabus 2027 · Group A + Branch Topics | BIPE 4455",
    description: "Polytechnic & JEECUP syllabus for 2027 — Group A (Class 10 Maths/Physics/Chemistry), all groups, branch-wise BTEUP topics, weightage. Per the 2026 syllabus.",
    keywords: [
      "JEECUP syllabus",
      "JEECUP syllabus 2027",
      "polytechnic syllabus",
      "polytechnic syllabus 2027",
      "JEECUP Group A syllabus",
      "UPJEE Polytechnic syllabus",
      "JEECUP topics weightage",
      "JEECUP सिलेबस",
      "JEECUP सिलेबस 2027",
      "पॉलिटेक्निक सिलेबस",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupPreviousPapers: {
    path: "/jeecup-previous-year-papers",
    title: "JEECUP Previous Year Papers · For JEECUP 2027 | BIPE 4455",
    description: "JEECUP previous year question papers (2020-2025) for JEECUP 2027 prep — where to download, topic-wise weightage, repeat patterns. Free BIPE-curated analysis.",
    keywords: [
      "JEECUP previous year papers",
      "JEECUP question paper download",
      "JEECUP sample papers",
      "JEECUP past year question papers",
      "JEECUP 2025 paper",
      "JEECUP solved papers",
      "JEECUP 2027 preparation",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupEligibility: {
    path: "/jeecup-eligibility-criteria",
    // CTR rewrite 29 May 2026 · broadened to capture "polytechnic
    // eligibility" (590/mo) alongside the JEECUP-specific cluster.
    // Searchers often start with the generic "can I do polytechnic
    // after X" framing before they encounter JEECUP — this page
    // should win both queries.
    title: "JEECUP Eligibility 2027 · After 10th, 12th, ITI | BIPE 4455",
    description: "Polytechnic & JEECUP eligibility for 2027 — group-wise rules, age limit, domicile, reserved category, minimum marks after Class 10/12/ITI. Based on 2026 norms.",
    keywords: [
      "JEECUP eligibility",
      "JEECUP eligibility criteria",
      "JEECUP eligibility 2027",
      "polytechnic eligibility",
      "polytechnic eligibility after 10th",
      "JEECUP age limit",
      "JEECUP Group A eligibility",
      "UPJEE Polytechnic eligibility",
      "JEECUP एलिजिबिलिटी",
      "पॉलिटेक्निक एलिजिबिलिटी",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupExamPattern: {
    path: "/jeecup-exam-pattern",
    title: "JEECUP Exam Pattern 2027 · CBT + Marking Scheme | BIPE 4455",
    description: "JEECUP exam pattern for 2027 — computer-based test, 100 questions in 150 minutes, 4 marks each (JEECUP 2027 brochure); exam 7–15 May 2027.",
    keywords: [
      "JEECUP exam pattern",
      "JEECUP exam pattern 2027",
      "JEECUP question format",
      "JEECUP marking scheme",
      "JEECUP negative marking",
      "UPJEE Polytechnic exam pattern",
      "JEECUP CBT format",
    ],
  },
  // 30 Nov 2026 · rolled to session 2027-28
  jeecupAfterResults: {
    path: "/jeecup-after-results-action-plan",
    title: "After JEECUP Result 2027 · Step-by-Step Plan | BIPE 4455",
    description: "JEECUP 2027 result ke baad kya kare? Rank interpretation, documents, counselling choice list and a 7 + 30-day action plan from BIPE for session 2027-28.",
    keywords: [
      "JEECUP result kya kare",
      "JEECUP after result action",
      "JEECUP counselling preparation",
      "JEECUP rank kya hai",
      "JEECUP result ke baad",
      "JEECUP 2027 result ke baad",
      "JEECUP रिजल्ट के बाद",
    ],
  },

  // ─────────────────────────────────────────────────────────────────
  // Phase 3 · BTEUP 2026 Resources hub (May 2026)
  //
  // Six procedural pages built from a shared template +
  // lib/bteup-resources.ts data file. The BTEUP cluster targets
  // post-admission procedural queries (semester exams, results,
  // fees, annual registration) that current and prospective BIPE
  // students search for — distinct from the JEECUP cluster
  // (entrance-exam-side procedures).
  // ─────────────────────────────────────────────────────────────────
  // 3 Dec 2026 · year-rolled. Pages tied to the running session say
  // 2026-27 and name 2027 for the next event (even-semester exams, admit
  // cards, results, fees; the January/July back-paper sittings). Pages
  // that are not tied to a year dropped it.
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupFamilyId: {
    path: "/bteup-family-id-registration",
    title: "BTEUP Family ID Registration · How to Link | BIPE 4455",
    description: "UP's new Family ID mandate for BTEUP students — how to register, link to your BTEUP record, and unlock state scholarships. Step-by-step from BIPE.",
    keywords: [
      "BTEUP Family ID",
      "BTEUP Family ID registration",
      "UP Family ID linking",
      "BTEUP student portal",
      "BTEUP फैमिली आईडी",
      "UP Family ID polytechnic",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupAdmitCard: {
    path: "/bteup-admit-card-download",
    title: "BTEUP Admit Card 2026-27 · Sem Exam Download | BIPE 4455",
    description: "Download your BTEUP semester admit card from bteup.ac.in — login, verify, fix errors. Even-semester cards are usually out in April 2027, ~2 weeks before exams.",
    keywords: [
      "BTEUP admit card",
      "BTEUP admit card download",
      "BTEUP semester exam admit card",
      "BTEUP hall ticket",
      "BTEUP एडमिट कार्ड",
      "polytechnic semester admit card UP",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupExamDates: {
    path: "/bteup-semester-exam-dates-2026",
    title: "BTEUP Semester Exam Dates 2026-27 · Odd/Even | BIPE 4455",
    description: "BTEUP exam calendar 2026-27 — odd semester (Nov), even semester (late Apr-May 2027), practicals, supplementary cycle. Verified pattern from bteup.ac.in.",
    keywords: [
      "BTEUP exam date",
      "BTEUP semester exam dates",
      "BTEUP exam dates 2026",
      "BTEUP exam dates 2027",
      "BTEUP exam calendar",
      "BTEUP एग्जाम डेट",
      "polytechnic semester exam UP",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupResult: {
    path: "/bteup-result-check",
    title: "BTEUP Result 2026-27 · Odd & Even Semester | BIPE 4455",
    description: "Check your BTEUP semester result at bteup.ac.in — marksheet, grades, grace marks, revaluation. The 2026-27 even-semester result usually follows in June 2027.",
    keywords: [
      "BTEUP result",
      "BTEUP result 2026",
      "BTEUP result 2027",
      "BTEUP semester result",
      "BTEUP marksheet download",
      "BTEUP रिजल्ट 2026",
      "BTEUP रिजल्ट 2027",
      "polytechnic semester result UP",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupFees: {
    path: "/bteup-exam-fees-payment",
    title: "BTEUP Exam Fees Payment 2026-27 · Online Guide | BIPE 4455",
    description: "Pay BTEUP exam fees online — portal guide, fee structure, late-fee window, failed payments. Next up: the 2026-27 even-semester exam fee, due in 2027.",
    keywords: [
      "BTEUP exam fees",
      "BTEUP fees payment",
      "BTEUP exam fee online",
      "BTEUP semester fee",
      "BTEUP एग्जाम फीस",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupRegistration: {
    path: "/bteup-student-registration",
    title: "BTEUP Student Registration 2026-27 · Documents | BIPE 4455",
    description: "BTEUP annual student registration — documents you submit, when, and how BIPE coordinates with BTEUP. Required for every diploma student every year.",
    keywords: [
      "BTEUP student registration",
      "BTEUP registration 2026",
      "BTEUP registration 2027",
      "BTEUP annual registration",
      "BTEUP enrollment",
      "BTEUP रजिस्ट्रेशन",
      "polytechnic student registration UP",
    ],
  },

  // ─────────────────────────────────────────────────────────────────
  // Phase 5 expansion · May 2026 · BTEUP keyword-gap fill
  // Six additional procedural pages targeting BTEUP search clusters
  // not covered by Phase 3 batch — highest-volume gaps first.
  // ─────────────────────────────────────────────────────────────────
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupSyllabus: {
    path: "/bteup-syllabus-2026",
    title: "BTEUP Syllabus 2026-27 · Branch & Semester-wise | BIPE 4455",
    description: "Complete BTEUP 2026-27 syllabus — branch + semester structure, theory + practical breakdown, NEP-aligned changes, where to download official PDFs. From BIPE.",
    keywords: [
      "BTEUP syllabus",
      "BTEUP syllabus 2026",
      "BTEUP syllabus 2027",
      "BTEUP polytechnic syllabus",
      "BTEUP curriculum",
      "polytechnic syllabus UP",
      "BTEUP सिलेबस",
      "बीटीईयूपी पाठ्यक्रम",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupBackPaper: {
    path: "/bteup-back-paper-supplementary-process",
    title: "BTEUP Back Paper 2026-27 · Supplementary Guide | BIPE 4455",
    description: "BTEUP back paper / supplementary guide — the 2026-27 sittings are usually in January and July 2027. Eligibility, registration, fees, timeline. From BIPE.",
    keywords: [
      "BTEUP back paper",
      "BTEUP supplementary exam",
      "BTEUP backlog process",
      "BTEUP supply exam",
      "BTEUP fail subject re-exam",
      "BTEUP बैक पेपर",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupGrading: {
    path: "/bteup-grading-cgpa-calculation",
    title: "BTEUP Grading System · CGPA & Percentage | BIPE 4455",
    description: "BTEUP grading scale, mark-to-grade mapping, SGPA + CGPA formula, percentage conversion for B.Tech lateral entry. Complete guide from BIPE.",
    keywords: [
      "BTEUP grading",
      "BTEUP CGPA",
      "BTEUP CGPA calculation",
      "BTEUP percentage calculation",
      "BTEUP SGPA",
      "BTEUP marksheet grade",
      "polytechnic CGPA formula",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupColleges: {
    path: "/bteup-affiliated-colleges-up",
    title: "BTEUP Affiliated Colleges in UP · How to Verify | BIPE 4455",
    description: "BTEUP-affiliated polytechnic colleges across Uttar Pradesh — government, aided, private categories. How to verify any college's affiliation. BIPE's place.",
    keywords: [
      "BTEUP affiliated colleges",
      "BTEUP college list UP",
      "polytechnic colleges UP",
      "BTEUP recognized colleges",
      "BTEUP polytechnic list",
      "BTEUP affiliation verification",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupMigration: {
    path: "/bteup-migration-noc-process",
    title: "BTEUP Migration NOC · College Transfer | BIPE 4455",
    description: "BTEUP migration + No Objection Certificate process — transfer between affiliated colleges, documents required, timeline, fees. From the BIPE academic office.",
    keywords: [
      "BTEUP migration",
      "BTEUP NOC",
      "BTEUP transfer certificate",
      "polytechnic college transfer",
      "BTEUP college change",
      "BTEUP migration process",
    ],
  },
  // 2 Dec 2026 · shortened to ≤60/≤160
  bteupDuplicateMarksheet: {
    path: "/bteup-duplicate-marksheet-application",
    title: "BTEUP Duplicate Marksheet · How to Apply | BIPE 4455",
    description: "Lost or damaged your BTEUP marksheet? Application process, fees, affidavit / FIR requirements, 4-6 week timeline. Step-by-step from BIPE.",
    keywords: [
      "BTEUP duplicate marksheet",
      "BTEUP lost marksheet",
      "BTEUP marksheet reissue",
      "duplicate marksheet polytechnic UP",
      "BTEUP marksheet damaged",
      "BTEUP डुप्लीकेट मार्कशीट",
    ],
  },
  // 2 Dec 2026 · SEO audit section 5 — official-links hub for the
  // "bteup student login" / "bteup ac in" / "upbte nic in" searches
  bteupStudentLogin: {
    path: "/bteup-student-login",
    title: "BTEUP Student Login 2026-27 · Official Links | BIPE 4455",
    description: "BTEUP student login at bteup.ac.in: your login ID, first-time password, forgot password, result link and every official BTEUP address, with Hindi steps.",
    keywords: [
      "BTEUP student login",
      "bteup login",
      "student login bteup",
      "bteup.ac.in login",
      "bteup ac in",
      "upbte nic in",
      "bteup nic in",
      "BTEUP स्टूडेंट लॉगिन",
    ],
  },
  // 2 Dec 2026 · SEO audit section 5 — Varanasi comparison, built on the
  // JEECUP 2026 rank report (not BTEUP's out-of-date institute data)
  polytechnicCollegesInVaranasi: {
    path: "/polytechnic-colleges-in-varanasi",
    twin: "hiVaranasiColleges",
    title: "Polytechnic Colleges in Varanasi 2027 · Full List | BIPE",
    description: "The 9 polytechnics in Varanasi district that admitted through JEECUP 2026 — 2 government, 7 private — with codes, branches, fees and how to choose.",
    keywords: [
      "polytechnic college in varanasi",
      "polytechnic colleges in varanasi",
      "government polytechnic varanasi",
      "private polytechnic college varanasi",
      "best polytechnic college in varanasi",
      "engineering colleges in varanasi",
      "वाराणसी पॉलिटेक्निक कॉलेज",
    ],
  },
  // 2 Dec 2026 · SEO audit section 5 — the UP Polytechnic pillar
  upPolytechnic: {
    path: "/up-polytechnic",
    title: "UP Polytechnic 2027 · Admission, Courses, Colleges | BIPE",
    description: "UP Polytechnic explained: JEECUP 2027 dates and eligibility, the 11 groups, every diploma course and how many colleges teach it, fees, and what comes next.",
    keywords: [
      "up polytechnic",
      "up polytechnic 2027",
      "up polytechnic admission",
      "government polytechnic up",
      "polytechnic courses list",
      "jeecup groups",
      "यूपी पॉलिटेक्निक",
    ],
  },
  // 22 Dec 2026 · adopted from BITE: official notices for applicants and
  // students (lib/notices.ts), kept current by the daily notices watch.
  notices: {
    path: "/notices",
    twin: "hiNotices",
    title: "Notices & Circulars — JEECUP, BTEUP, Scholarships | BIPE",
    description: `Official notices for BIPE Varanasi applicants and students: ${ENTRANCE_EXAM} admissions, BTEUP exams and results, scholarships, each linked to its source.`,
  },
  // ── Hindi pages · Dec 2026 ─────────────────────────────────────────
  // Real Hindi pages at their own URLs (app/(hi)/hi/*), each the twin of
  // an English route. Owner asked 3 Dec 2026 for the EN/हिं switch to
  // change the page, not just the menu labels.
  hiHome: {
    path: "/hi",
    lang: "hi-IN",
    twin: "home",
    title: `वाराणसी में पॉलिटेक्निक कॉलेज | BIPE (कोड ${INSTITUTE_CODE})`,
    description: `BIPE वाराणसी: AICTE से मान्यता प्राप्त पॉलिटेक्निक, BTEUP की ${PUBLIC_BRANCHES.length} डिप्लोमा ब्रांच, JEECUP कोड ${INSTITUTE_CODE}। सत्र ${OPEN_SESSION} में एडमिशन ${ENTRANCE_EXAM} से होगा।`,
    keywords: [
      "पॉलिटेक्निक कॉलेज वाराणसी",
      "वाराणसी में पॉलिटेक्निक",
      "बीआईपीई वाराणसी",
      "पॉलिटेक्निक एडमिशन 2027",
      `JEECUP कोड ${INSTITUTE_CODE}`,
      "polytechnic college varanasi hindi",
    ],
  },
  hiAdmission: {
    path: "/hi/admission",
    lang: "hi-IN",
    twin: "admission",
    title: `पॉलिटेक्निक एडमिशन ${OPEN_SESSION} · ${ENTRANCE_EXAM} | BIPE`,
    description: `BIPE वाराणसी में एडमिशन: ${ENTRANCE_EXAM} फ़ॉर्म ${toHindiDate(JEECUP_REG_CLOSES)} तक, परीक्षा ${toHindiDate(JEECUP_EXAM_WINDOW)}, काउंसलिंग में कोड ${INSTITUTE_CODE} चुनें। योग्यता, दस्तावेज़ और तारीखें।`,
    keywords: [
      "पॉलिटेक्निक में एडमिशन कैसे लें",
      "पॉलिटेक्निक एडमिशन 2027",
      "JEECUP 2027",
      "वाराणसी पॉलिटेक्निक एडमिशन",
      `कॉलेज कोड ${INSTITUTE_CODE}`,
    ],
  },
  hiFees: {
    path: "/hi/fees",
    lang: "hi-IN",
    twin: "fees",
    title: `BIPE पॉलिटेक्निक फ़ीस · ₹${_hiFee} सालाना (${CLOSED_SESSION})`,
    description: `BIPE वाराणसी की फ़ीस: ${CLOSED_SESSION} में ट्यूशन ₹${_hiFee} प्रति वर्ष (AFRC), हर ब्रांच में एक जैसी। कोई कैपिटेशन या डोनेशन नहीं। स्कॉलरशिप, हॉस्टल और रिफ़ंड नियम।`,
  },
  hiCourses: {
    path: "/hi/courses",
    lang: "hi-IN",
    twin: "courses",
    title: `पॉलिटेक्निक कोर्स वाराणसी · BTEUP की ${PUBLIC_BRANCHES.length} ब्रांच | BIPE`,
    description: `BIPE वाराणसी के 3 साल के डिप्लोमा कोर्स: ${_hiBranches}। कुल ${PUBLIC_SEATS} सीटें, 10वीं पास के बाद JEECUP से एडमिशन।`,
  },
  hiApply: {
    path: "/hi/apply",
    lang: "hi-IN",
    twin: "apply",
    title: `BIPE पूछताछ फ़ॉर्म · सत्र ${OPEN_SESSION} · कोड ${INSTITUTE_CODE}`,
    description: `BIPE वाराणसी में सत्र ${OPEN_SESSION} के लिए पूछताछ: नाम, मोबाइल और कोर्स भरें। एडमिशन टीम 24 घंटे में कॉल करके ${ENTRANCE_EXAM} फ़ॉर्म में मदद करेगी।`,
  },
  hiContact: {
    path: "/hi/contact",
    lang: "hi-IN",
    twin: "contact",
    title: `BIPE वाराणसी संपर्क · ${DATA.contact.phone} · हिंदी में बात करें`,
    description: `BIPE से संपर्क: फ़ोन ${DATA.contact.phone}, WhatsApp ${DATA.contact.whatsappPhone}, ईमेल ${DATA.contact.email}। पता: ${ADDRESS_HI_SHORT}। ${OFFICE_HOURS_HI}।`,
  },
  // 23 Dec 2026 · Hindi twin of the Varanasi comparison. Dec 2026 GSC:
  // "polytechnic college" alone drew 1,487 impressions and 0 clicks, and the
  // Hindi pages had impressions but no clicks — a Hindi page aimed at
  // Varanasi families, linked from the Hindi admission posts.
  hiVaranasiColleges: {
    path: "/hi/polytechnic-college-varanasi",
    lang: "hi-IN",
    twin: "polytechnicCollegesInVaranasi",
    title: "वाराणसी के पॉलिटेक्निक कॉलेज 2027 · पूरी सूची | BIPE",
    description: `वाराणसी ज़िले के 9 पॉलिटेक्निक जिनमें JEECUP 2026 से एडमिशन हुआ — 2 सरकारी, 7 निजी — कोड, ब्रांच, रेटिंग, फ़ीस और कॉलेज चुनने की 6 जाँच। BIPE कोड ${INSTITUTE_CODE}।`,
    keywords: [
      "पॉलिटेक्निक कॉलेज वाराणसी",
      "वाराणसी पॉलिटेक्निक कॉलेज लिस्ट",
      "सरकारी पॉलिटेक्निक वाराणसी",
      "बनारस पॉलिटेक्निक कॉलेज",
      "polytechnic college varanasi hindi",
    ],
  },
  hiNotices: {
    path: "/hi/notices",
    lang: "hi-IN",
    twin: "notices",
    title: "सूचनाएँ और परिपत्र · JEECUP, BTEUP, छात्रवृत्ति | BIPE",
    description: `BIPE वाराणसी के आवेदकों और छात्रों के लिए आधिकारिक सूचनाएँ: ${ENTRANCE_EXAM} एडमिशन, BTEUP परीक्षा व रिज़ल्ट और छात्रवृत्ति, हर सूचना मूल स्रोत के लिंक के साथ।`,
  },
};

// Note: a duplicate `metaFor(key)` Metadata builder used to live here
// alongside ROUTES, but it had no `og:image` and emitted a lying
// `hi-IN` hreflang (no real SSR Hindi page exists; lib/seo.ts retired
// that pattern explicitly as an E-E-A-T penalty risk). It was dead
// code — zero imports — so it was removed. All page metadata flows
// through `metadataFor(slug)` in lib/seo.ts, which is the single
// source of truth.
