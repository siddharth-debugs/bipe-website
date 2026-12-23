/**
 * Content of the Hindi pages under /hi (Dec 2026), rendered by
 * components/hindi/HindiPage.tsx.
 *
 * Owner, 3 Dec 2026: the EN/हिं switch must change the page, not only the
 * menu. These pages are the Hindi twins of /, /admission, /fees,
 * /courses, /contact and (Dec 2026) /polytechnic-colleges-in-varanasi
 * (lib/routes.ts `twin`, lib/langTwins.ts).
 *
 * Sourced, never restated: session labels and JEECUP dates
 * (lib/admissionSeason.ts), branches, seats, fee, contact details and the
 * headline stats (lib/data.ts), placements (lib/placement-stats.ts).
 *
 * MANUAL literals — copied from the English pages, with no code source.
 * When one changes there, change it here in the same commit (the same list
 * app/(site)/llms.txt/route.ts keeps):
 *   - hostel ₹12,000/year + mess ₹4,000/month, pure-veg mess, girls'
 *     hostel "on the trust's roadmap" (/fees, /hostel, /contact FAQ)
 *   - BIPE scholarships: 50% for a top-2,000 JEECUP rank, 10% for 90%+ in
 *     Class 10 (/fees, /scholarships)
 *   - refund tiers 100% / 50% / 10%, 30 working days (/fees)
 *   - distances: ~14 km / ~35 min from Varanasi Cantt, Khalishpur station
 *     1.8 km, LBS airport 14.1 km (/contact)
 *   - facilities: 120-system computer lab, 8 workshop sections (home)
 *   - 2,200+ alumni; recruiter names (home, /courses)
 *   - reporting documents list (/contact FAQ)
 */
import { DATA, PUBLIC_BRANCHES, PUBLIC_SEATS } from "@/lib/data";
import {
  CLOSED_SESSION,
  ENTRANCE_EXAM,
  INSTITUTE_CODE,
  JEECUP_EXAM_WINDOW,
  JEECUP_FEE,
  JEECUP_REG_CLOSES,
  JEECUP_REG_OPENED,
  OPEN_SESSION,
} from "@/lib/admissionSeason";
import { PLACEMENT_STATS, formatPlacements } from "@/lib/placement-stats";
import { getPostBySlug } from "@/lib/blogPosts";
import { ADDRESS_HI, OFFICE_HOURS_HI, branchShortHi, joinHi, toHindiDate, toHindiFee } from "@/lib/hindi";
import { CHECKED_ON_HI, COLLEGES, GOVT_COUNT, NOT_IN_2026_REPORT, PRIVATE_COUNT, RATINGS_CHECKED_ON_HI, bipeRating } from "@/lib/varanasiColleges";

export type HiLink = { label: string; href: string };
type BlockBase = { eyebrow?: string; title: string; accent?: string; intro?: string; links?: HiLink[] };
export type HiBlock =
  | (BlockBase & { kind: "text"; paras: string[]; bullets?: string[] })
  | (BlockBase & { kind: "steps"; steps: { title: string; body: string }[] })
  | (BlockBase & { kind: "cards"; cards: { title: string; body: string; meta?: string; link?: HiLink }[] })
  | (BlockBase & { kind: "table"; head: string[]; rows: string[][]; note?: string });

export type HindiPageKey = "hiHome" | "hiAdmission" | "hiFees" | "hiCourses" | "hiContact" | "hiVaranasiColleges";

export type HindiPageData = {
  key: HindiPageKey;
  /** Breadcrumb name (BreadcrumbList JSON-LD). */
  crumb: string;
  eyebrow: string;
  h1: string;
  h1Accent?: string;
  lead: string;
  session: string;
  officeHours: string;
  facts: { label: string; value: string; sub?: string; href?: string }[];
  blocks: HiBlock[];
  faqs: { q: string; a: string }[];
};

// ── Sourced values ─────────────────────────────────────────────────────

function stat(label: string): string {
  const s = DATA.stats.find((x) => x.label === label);
  if (!s) throw new Error(`lib/hindiPages.ts needs DATA.stats "${label}" — renamed in lib/data.ts?`);
  return s.num;
}

const YEARS = stat("Years on record");
const MENTOR = stat("Mentor : student ratio");
const ACRES = stat("Acre Phoolpur campus");
const PLACED = formatPlacements(PLACEMENT_STATS.totalPlacements);
const BRANCH_COUNT = PUBLIC_BRANCHES.length;

const FEES = new Set(PUBLIC_BRANCHES.map((b) => b.fee));
if (FEES.size !== 1) throw new Error("lib/hindiPages.ts says one fee for every branch — the branch data now disagrees");
const FEE = PUBLIC_BRANCHES[0].fee; // "30,150"
const FEE_NUM = Number(FEE.replace(/,/g, ""));
const inr = (n: number) => n.toLocaleString("en-IN");

const C = DATA.contact;
const MAPS_URL = DATA.social.find((s) => s.name === "Google Business Profile")?.url ?? "https://maps.google.com/?q=BIPE+Varanasi";

const REG_OPENED = toHindiDate(JEECUP_REG_OPENED);
const REG_CLOSES = toHindiDate(JEECUP_REG_CLOSES);
const EXAM = toHindiDate(JEECUP_EXAM_WINDOW);
const EXAM_FEE = toHindiFee(JEECUP_FEE);

/** Hindi descriptions, by branch slug. A public branch without one fails the build. */
const BRANCH_HI_DESC: Record<string, string> = {
  "computer-science-engineering":
    "प्रोग्रामिंग, डेटा स्ट्रक्चर, नेटवर्क और AI/ML — 120 कंप्यूटर वाली लैब में पढ़ाई। आगे B.Tech (CSE) का मज़बूत रास्ता।",
  "civil-engineering":
    "स्मार्ट सिटी, भारतमाला और काशी विश्वनाथ कॉरिडोर जैसे कामों में सिविल डिप्लोमा वालों की ज़रूरत है। SSC JE और RRB JE के लिए पात्रता।",
  "electrical-engineering":
    "पावर, डिस्ट्रीब्यूशन, रिन्यूएबल एनर्जी और EV। RRB JE और SSC JE का मज़बूत रास्ता; UPPCL, Tata Power और Adani Solar हमारे छात्रों को नौकरी देते हैं।",
  "mechanical-engineering-production":
    "वर्कशॉप में हाथ से काम — वेल्डिंग, फ़िटिंग, फ़ाउंड्री, मशीनिंग और CNC। Mahindra, JCB, Tata Motors और BHEL में अप्रेंटिसशिप के रास्ते।",
};
for (const b of PUBLIC_BRANCHES) {
  if (!BRANCH_HI_DESC[b.slug]) throw new Error(`lib/hindiPages.ts: no Hindi description for branch "${b.slug}"`);
}

/** A link to a blog post; fails the build if the post is gone. */
function guide(slug: string, label: string): HiLink {
  if (!getPostBySlug(slug)) throw new Error(`lib/hindiPages.ts links blog slug "${slug}", which is not in lib/blogPosts.ts`);
  return { label, href: `/blog/${slug}` };
}

const branchCards = PUBLIC_BRANCHES.map((b) => ({
  meta: `BTEUP कोड ${b.code} · ${b.seats} सीटें`,
  title: b.hi,
  body: BRANCH_HI_DESC[b.slug],
  link: { label: "पूरी जानकारी (अंग्रेज़ी में)", href: `/courses/${b.slug}` },
}));

const branchTableRows = PUBLIC_BRANCHES.map((b) => [b.hi, b.code, String(b.seats)]);

const common = { session: OPEN_SESSION, officeHours: "सोम–शनि, सुबह 9 से शाम 5" };

// ── Pages ──────────────────────────────────────────────────────────────

const home: HindiPageData = {
  key: "hiHome",
  crumb: "होम",
  ...common,
  eyebrow: "वाराणसी का AICTE से मान्यता प्राप्त पॉलिटेक्निक",
  h1: "इंजीनियर बनने की शुरुआत",
  h1Accent: "यहीं से।",
  lead: `BIPE (बनारस इंस्टीट्यूट ऑफ़ पॉलिटेक्निक एंड इंजीनियरिंग), वाराणसी — 2010 से डिप्लोमा इंजीनियरिंग। BTEUP की ${BRANCH_COUNT} ब्रांच, हर 20 छात्रों पर एक मेंटर और अब तक ${PLACED} प्लेसमेंट। सत्र ${OPEN_SESSION} में एडमिशन ${ENTRANCE_EXAM} से होगा, कॉलेज कोड ${INSTITUTE_CODE}।`,
  facts: [
    { label: "सालों का रिकॉर्ड", value: YEARS, sub: "2010 से" },
    { label: "प्लेसमेंट", value: PLACED, sub: "TPO से सत्यापित" },
    { label: "डिप्लोमा ब्रांच", value: String(BRANCH_COUNT), sub: `BTEUP से संबद्ध · कोड ${INSTITUTE_CODE}` },
    { label: "मेंटर : छात्र", value: MENTOR, sub: "अभिभावकों से घर जाकर मुलाक़ात" },
    { label: "फूलपुर कैंपस", value: `${ACRES} एकड़`, sub: "हॉस्टल और लैब के साथ" },
  ],
  blocks: [
    {
      kind: "steps",
      eyebrow: `सत्र ${OPEN_SESSION} · पूछताछ शुरू`,
      title: `सत्र ${OPEN_SESSION} में`,
      accent: "एडमिशन के तीन कदम।",
      intro: `अब हर पूछताछ सत्र ${OPEN_SESSION} के लिए है। सत्र ${CLOSED_SESSION} की सीटें भर चुकी हैं और कक्षाएँ चल रही हैं।`,
      steps: [
        { title: "पूछताछ करें", body: "एडमिशन टीम सोमवार से शनिवार 24 घंटे के भीतर हिंदी या अंग्रेज़ी में कॉल करती है — ब्रांच, फ़ीस, हॉस्टल और कैंपस विज़िट पर।" },
        { title: `${ENTRANCE_EXAM} का फ़ॉर्म भरें`, body: `रजिस्ट्रेशन ${REG_CLOSES} तक खुला है और परीक्षा ${EXAM} के बीच होगी। फ़ॉर्म सही भरने में हम मदद करते हैं।` },
        { title: `काउंसलिंग में कोड ${INSTITUTE_CODE} चुनें`, body: `रिज़ल्ट के बाद काउंसलिंग में BIPE (कोड ${INSTITUTE_CODE}) और अपनी पसंद की ब्रांच भरें। कैंपस पर रिपोर्ट करने तक हर राउंड में हम साथ रहते हैं।` },
      ],
      links: [
        { label: "एडमिशन की पूरी जानकारी", href: "/hi/admission" },
        guide("polytechnic-me-admission-kaise-le", "पॉलिटेक्निक में एडमिशन कैसे लें"),
      ],
    },
    {
      kind: "cards",
      eyebrow: "कोर्स",
      title: `BTEUP की ${BRANCH_COUNT} ब्रांच,`,
      accent: "तीन साल का डिप्लोमा।",
      intro: `कक्षा 10 के बाद तीन साल (6 सेमेस्टर) का डिप्लोमा। चारों ब्रांच में कुल ${PUBLIC_SEATS} सीटें और सबकी फ़ीस एक जैसी।`,
      cards: branchCards,
      links: [{ label: "सभी कोर्स देखें", href: "/hi/courses" }],
    },
    {
      kind: "cards",
      eyebrow: "BIPE क्यों",
      title: "परिवार BIPE को",
      accent: "क्यों चुनते हैं।",
      cards: [
        { title: "एक मेंटर, बीस छात्र", body: `हर फ़ैकल्टी सदस्य 20 छात्रों का मेंटर होता है और समय-समय पर अभिभावकों से घर जाकर मिलता है। मेंटर अनुपात ${MENTOR}।` },
        { title: "AFRC से तय फ़ीस, कोई कैपिटेशन नहीं", body: `${CLOSED_SESSION} में ट्यूशन ₹${FEE} प्रति वर्ष थी, हर ब्रांच में एक जैसी। कोई डोनेशन नहीं, हर भुगतान की रसीद।` },
        { title: "हाथ से सीखना", body: "वर्कशॉप के 8 सेक्शन (फ़िटिंग, वेल्डिंग, फ़ाउंड्री, मशीनिंग, CNC, शीट मेटल), 120 सिस्टम वाली कंप्यूटर लैब, सर्वे यार्ड और ब्रांच लैब।" },
        { title: `${YEARS} साल का रिकॉर्ड`, body: `${PLACED} प्लेसमेंट (TPO से सत्यापित) — Mahindra, Tata Steel, Krishna Maruti, JCB, Asian Paints में; और रेलवे, UPPCL, SSC JE जैसी सरकारी नौकरियों में भी।` },
      ],
    },
    {
      kind: "text",
      eyebrow: "BIPE ट्रस्ट स्कॉलरशिप",
      title: `${ENTRANCE_EXAM} में टॉप 2,000 रैंक लाएँ —`,
      accent: "ट्यूशन में 50% छूट।",
      paras: [
        `${ENTRANCE_EXAM} में टॉप 2,000 (ऑल-इंडिया) रैंक लाने वाले छात्रों को BIPE की ट्यूशन में 50% छूट मिलती है। फ़ीस जमा करते समय रैंक कार्ड दिखाने पर यह सीधे लागू होती है।`,
        "यह छूट UP सरकार की पोस्ट-मैट्रिक स्कॉलरशिप के साथ भी मिलती है। कक्षा 10 में 90% या उससे ज़्यादा अंक वालों को 10% की छूट अलग से है।",
      ],
      links: [{ label: "फ़ीस और स्कॉलरशिप", href: "/hi/fees" }],
    },
    {
      kind: "text",
      eyebrow: "कैंपस",
      title: `फूलपुर में ${ACRES} एकड़ का कैंपस।`,
      paras: [
        "कैंपस में 120 सिस्टम वाली कंप्यूटर लैब, 8 सेक्शन की मैकेनिकल वर्कशॉप, इलेक्ट्रिकल लैब, सिविल सर्वे यार्ड, लाइब्रेरी और खेल का मैदान है।",
        "लड़कों के लिए कैंपस में हॉस्टल है — फ़र्निश्ड कमरे, शाकाहारी मेस, वाई-फ़ाई और 24 घंटे सुरक्षा। लड़कियों का हॉस्टल ट्रस्ट की योजना में है; अभी छात्राएँ डे-स्कॉलर के रूप में पढ़ती हैं।",
      ],
      links: [
        { label: "कैसे पहुँचें", href: "/hi/contact" },
        { label: "कैंपस टूर (अंग्रेज़ी में)", href: "/campus" },
      ],
    },
  ],
  faqs: [
    {
      q: "BIPE में एडमिशन कैसे होता है?",
      a: `केवल JEECUP काउंसलिंग से, कॉलेज कोड ${INSTITUTE_CODE}। सत्र ${OPEN_SESSION} के लिए ${ENTRANCE_EXAM} का फ़ॉर्म jeecup.admissions.nic.in पर ${REG_CLOSES} तक भरें, परीक्षा ${EXAM} के बीच होगी, फिर काउंसलिंग में BIPE ${INSTITUTE_CODE} चुनें।`,
    },
    {
      q: "BIPE की फ़ीस कितनी है?",
      a: `${CLOSED_SESSION} में ट्यूशन ₹${FEE} प्रति वर्ष थी (AFRC से स्वीकृत), हर ब्रांच में एक जैसी। ${OPEN_SESSION} की फ़ीस AFRC काउंसलिंग से पहले घोषित करेगा। हॉस्टल और मेस का खर्च अलग है।`,
    },
    {
      q: "क्या BIPE को AICTE की मान्यता है?",
      a: `हाँ। BIPE की AICTE स्थायी ID ${C.aicte} है। यह BTEUP से संबद्ध है (JEECUP कोड ${INSTITUTE_CODE}) और AISHE में पंजीकृत है।`,
    },
    {
      q: "BIPE कहाँ है?",
      a: `${ADDRESS_HI}। वाराणसी कैंट स्टेशन से लगभग 14 किमी, ऑटो या कैब से करीब 35 मिनट।`,
    },
    {
      q: "क्या एडमिशन टीम से हिंदी में बात हो सकती है?",
      a: "हाँ। फ़ोन, WhatsApp या कैंपस विज़िट — एडमिशन टीम हिंदी और अंग्रेज़ी दोनों में बात करती है।",
    },
  ],
};

const admission: HindiPageData = {
  key: "hiAdmission",
  crumb: "प्रवेश",
  ...common,
  eyebrow: `प्रवेश · सत्र ${OPEN_SESSION}`,
  h1: "एडमिशन का एक ही रास्ता —",
  h1Accent: `JEECUP कोड ${INSTITUTE_CODE}।`,
  lead: `BIPE वाराणसी में पॉलिटेक्निक एडमिशन केवल JEECUP काउंसलिंग से होता है, कॉलेज कोड ${INSTITUTE_CODE}। अब हर पूछताछ सत्र ${OPEN_SESSION} के लिए है, ${ENTRANCE_EXAM} के ज़रिए। सत्र ${CLOSED_SESSION} की सीटें भर चुकी हैं और कक्षाएँ चल रही हैं।`,
  facts: [
    { label: "रजिस्ट्रेशन शुरू", value: REG_OPENED, sub: "jeecup.admissions.nic.in पर" },
    { label: "आवेदन की आख़िरी तारीख", value: REG_CLOSES, sub: `फ़ीस ${EXAM_FEE}` },
    { label: "प्रवेश परीक्षा", value: EXAM, sub: "JEECUP ग्रुप A · कंप्यूटर आधारित" },
    { label: "BIPE का कोड", value: INSTITUTE_CODE, sub: "काउंसलिंग में यही भरें" },
  ],
  blocks: [
    {
      kind: "steps",
      eyebrow: "पूरा रास्ता",
      title: "रजिस्ट्रेशन से पहले दिन तक —",
      accent: "छह कदम।",
      steps: [
        { title: "JEECUP पर रजिस्ट्रेशन", body: `jeecup.admissions.nic.in पर अपना कैंडिडेट प्रोफ़ाइल बनाएँ। BIPE का कॉलेज कोड ${INSTITUTE_CODE} है — चॉइस भरते समय यही चाहिए।` },
        { title: "JEECUP परीक्षा दें", body: "कक्षा 10 के गणित और विज्ञान पर आधारित कंप्यूटर टेस्ट। तीन साल के डिप्लोमा के लिए ग्रुप A की परीक्षा होती है।" },
        { title: "दस्तावेज़ तैयार रखें", body: "मूल दस्तावेज़ और दो स्व-सत्यापित फ़ोटोकॉपी: JEECUP रैंक कार्ड, 10वीं की मार्कशीट, ट्रांसफ़र और कैरेक्टर सर्टिफ़िकेट, आधार, फ़ोटो और कैटेगरी प्रमाणपत्र।" },
        { title: "काउंसलिंग में शामिल हों", body: `चॉइस फ़िलिंग में BIPE का कोड ${INSTITUTE_CODE} और अपनी ब्रांच प्राथमिकता के क्रम में भरें। इसी से तय होता है कि सिस्टम आपको कौन सी सीट दे सकता है।` },
        { title: "फ़ीस जमा करें", body: `${CLOSED_SESSION} में सालाना ट्यूशन ₹${FEE} थी — AFRC से स्वीकृत, चारों ब्रांच में एक जैसी; ${OPEN_SESSION} की फ़ीस AFRC घोषित करेगा। UPI, नेट बैंकिंग, डिमांड ड्राफ़्ट या अकाउंट्स ऑफ़िस में नकद।` },
        { title: "कक्षाएँ शुरू", body: `ओरिएंटेशन, मेंटर और हॉस्टल का आवंटन। सत्र ${OPEN_SESSION} BTEUP के कैलेंडर के अनुसार शुरू होगा।` },
      ],
      links: [guide("jeecup-form-kaise-bharein-2026-step-by-step", "JEECUP फ़ॉर्म कैसे भरें (हिंदी गाइड)")],
    },
    {
      kind: "text",
      eyebrow: "योग्यता",
      title: "कौन आवेदन कर सकता है?",
      paras: [
        "BIPE के तीन साल के डिप्लोमा के लिए कक्षा 10 पास होना ज़रूरी है, जिसमें गणित और विज्ञान विषय हों। प्रवेश परीक्षा JEECUP ग्रुप A है।",
        "कक्षा 12 के बाद सीधे दूसरे साल में (लेटरल एंट्री) प्रवेश का रास्ता JEECUP ग्रुप K है।",
        "दूसरे राज्यों (जैसे बिहार) के छात्र भी JEECUP दे सकते हैं। वे ओपन/जनरल कैटेगरी में सीट पाते हैं, और इसके लिए UP का निवास प्रमाणपत्र ज़रूरी नहीं है।",
      ],
      links: [
        guide("polytechnic-me-kaun-si-branch-best-hai-2026", "कौन सी ब्रांच चुनें"),
        guide("diploma-kya-hota-hai", "डिप्लोमा क्या होता है"),
      ],
    },
    {
      kind: "table",
      eyebrow: "सीटें",
      title: `${BRANCH_COUNT} ब्रांच,`,
      accent: `कुल ${PUBLIC_SEATS} सीटें।`,
      head: ["ब्रांच", "BTEUP कोड", "सीटें"],
      rows: branchTableRows,
      note: `हर ब्रांच BTEUP से संबद्ध है और सबकी ट्यूशन एक जैसी (${CLOSED_SESSION} में ₹${FEE} प्रति वर्ष)। ब्रांच का फ़ैसला काम की पसंद से करें, फ़ीस से नहीं।`,
      links: [{ label: "कोर्स की पूरी जानकारी", href: "/hi/courses" }],
    },
  ],
  faqs: [
    { q: "पॉलिटेक्निक में एडमिशन कैसे लें?", a: `उत्तर प्रदेश में पॉलिटेक्निक एडमिशन JEECUP से होता है। पाँच कदम: (1) ${REG_CLOSES} तक jeecup.admissions.nic.in पर ${ENTRANCE_EXAM} का फ़ॉर्म भरें, (2) ${EXAM} के बीच ग्रुप A की परीक्षा दें, (3) रैंक कार्ड आने पर ऑनलाइन काउंसलिंग में रजिस्टर करें, (4) चॉइस फ़िलिंग में BIPE वाराणसी का कोड ${INSTITUTE_CODE} और अपनी ब्रांच भरें, (5) सीट मिलने पर दस्तावेज़ सत्यापन कराकर फ़ीस जमा करें। BIPE में चार ब्रांच हैं — कंप्यूटर साइंस, सिविल, इलेक्ट्रिकल और मैकेनिकल (प्रोडक्शन) — और ट्यूशन चारों में एक जैसी (${CLOSED_SESSION} में ₹${FEE} प्रति वर्ष)। मदद के लिए WhatsApp या फ़ोन करें।` },
    { q: "पॉलिटेक्निक में एडमिशन के लिए क्या योग्यता चाहिए?", a: "कक्षा 10 पास, जिसमें गणित और विज्ञान हों। प्रवेश JEECUP ग्रुप A की परीक्षा से होता है, और काउंसलिंग में BIPE का कोड 4455 भरना होता है।".replace("4455", INSTITUTE_CODE) },
    { q: `${ENTRANCE_EXAM} का फ़ॉर्म कब तक भर सकते हैं?`, a: `${REG_OPENED} से ${REG_CLOSES} तक, jeecup.admissions.nic.in पर। आवेदन फ़ीस ${EXAM_FEE} है। परीक्षा ${EXAM} के बीच होगी।` },
    { q: "BIPE का JEECUP कोड क्या है?", a: `${INSTITUTE_CODE}। काउंसलिंग की चॉइस फ़िलिंग में BIPE वाराणसी को इसी कोड से चुनें।` },
    { q: "रिपोर्टिंग के समय कौन से दस्तावेज़ चाहिए?", a: "JEECUP रैंक कार्ड / अलॉटमेंट लेटर, 10वीं की मार्कशीट, स्कूल का ट्रांसफ़र और कैरेक्टर सर्टिफ़िकेट, आधार, 8 पासपोर्ट फ़ोटो, बैंक पासबुक का पहला पेज और एंटी-रैगिंग शपथ-पत्र। अगर JEECUP फ़ॉर्म में SC/ST/OBC/EWS आरक्षण लिया है, तो पिछले 3 साल के भीतर बना कैटेगरी प्रमाणपत्र भी ज़रूरी है, जिसमें नाम 10वीं की मार्कशीट जैसा हो।" },
    { q: "क्या बिहार या दूसरे राज्य के छात्र एडमिशन ले सकते हैं?", a: `हाँ। दूसरे राज्यों के छात्र JEECUP देकर ओपन/जनरल कैटेगरी में सीट पाते हैं; UP का निवास प्रमाणपत्र ज़रूरी नहीं है। काउंसलिंग में BIPE का कोड ${INSTITUTE_CODE} भरें।` },
  ],
};

const fees: HindiPageData = {
  key: "hiFees",
  crumb: "फ़ीस",
  ...common,
  eyebrow: `फ़ीस · AFRC के नवीनतम आँकड़े (${CLOSED_SESSION})`,
  h1: `ट्यूशन ₹${FEE} प्रति वर्ष।`,
  h1Accent: "हर रुपये का हिसाब।",
  lead: `BIPE की ट्यूशन फ़ीस AFRC (प्रवेश एवं शुल्क नियामक समिति, उत्तर प्रदेश) से स्वीकृत है और हर ब्रांच में एक जैसी है। कोई कैपिटेशन, कोई डोनेशन, किसी सेमेस्टर में कोई अचानक शुल्क नहीं, और हर भुगतान की रसीद। ये ${CLOSED_SESSION} के आँकड़े हैं; ${OPEN_SESSION} की फ़ीस AFRC ${ENTRANCE_EXAM} की काउंसलिंग से पहले घोषित करेगा।`,
  facts: [
    { label: "सालाना ट्यूशन", value: `₹${FEE}`, sub: `${CLOSED_SESSION} · AFRC से स्वीकृत` },
    { label: "ब्रांच", value: String(BRANCH_COUNT), sub: "सबकी फ़ीस एक जैसी" },
    { label: "कैपिटेशन / डोनेशन", value: "₹0", sub: "कभी नहीं" },
    { label: "तीन साल की ट्यूशन", value: `₹${inr(FEE_NUM * 3)}`, sub: "हॉस्टल और मेस अलग" },
  ],
  blocks: [
    {
      kind: "table",
      eyebrow: "फ़ीस का ब्योरा",
      title: "हर हिस्सा,",
      accent: "अलग-अलग।",
      head: ["मद", "राशि", "कब"],
      rows: [
        ["ट्यूशन", `₹${FEE}`, "हर साल · AFRC से स्वीकृत · हर ब्रांच में एक जैसी"],
        ["एडमिशन फ़ीस", "घोषणा बाकी", "केवल पहले साल, रिपोर्टिंग के समय"],
        ["परीक्षा फ़ीस", "घोषणा बाकी", "BTEUP के नियमों के अनुसार, हर सेमेस्टर"],
        ["लाइब्रेरी फ़ीस", "घोषणा बाकी", "हर साल"],
        ["कॉशन मनी", "घोषणा बाकी", "कोर्स पूरा होने पर वापस"],
        ["ID कार्ड", "घोषणा बाकी", "एक बार"],
      ],
      note: `"घोषणा बाकी" वाले हिस्सों की राशि AFRC की अधिसूचना के बाद यहाँ और अंग्रेज़ी फ़ीस पेज पर दी जाएगी। लिखित में ताज़ा राशि के लिए ${C.email} पर ईमेल करें।`,
    },
    {
      kind: "table",
      eyebrow: "पूरी तस्वीर",
      title: "तीन साल,",
      accent: "एक संख्या।",
      intro: `कई लिस्टिंग वेबसाइटें BIPE के तीन साल का खर्च ₹1,00,800 या "₹1.01 लाख" दिखाती हैं। वह उनका अपना अनुमान है, AFRC का आँकड़ा नहीं। AFRC ने ट्यूशन ₹${FEE} प्रति वर्ष तय की है, इसलिए तीन साल की ट्यूशन ₹${inr(FEE_NUM * 3)} है। हॉस्टल और मेस अलग हैं, क्योंकि हर छात्र नहीं लेता।`,
      head: ["मद", "हिसाब", "तीन साल में"],
      rows: [
        ["ट्यूशन", `₹${FEE} × 3 साल`, `₹${inr(FEE_NUM * 3)} — हर छात्र, हर ब्रांच`],
        ["हॉस्टल (रहना)", "₹12,000 × 3 साल", "₹36,000 — केवल कैंपस के लड़कों के हॉस्टल में रहने पर"],
        ["मेस", "₹4,000 × जितने महीने रहें", "महीने-दर-महीने, सिर्फ़ रहने के महीनों का"],
        ["एडमिशन, परीक्षा, लाइब्रेरी, कॉशन, ID", "AICTE / BTEUP के नियम", "छोटी राशि; AFRC की अधिसूचना के बाद ऊपर दी जाएगी"],
        ["डे-स्कॉलर का कुल", "ट्यूशन", `₹${inr(FEE_NUM * 3)} + छोटे हिस्से`],
        ["हॉस्टल में रहने वाले का कुल", "ट्यूशन + हॉस्टल", `₹${inr(FEE_NUM * 3 + 36000)} + मेस + छोटे हिस्से`],
      ],
      note: `${ENTRANCE_EXAM} में टॉप 2,000 रैंक पर तीन साल की ट्यूशन आधी, ₹${inr((FEE_NUM * 3) / 2)}, रह जाती है। ${OPEN_SESSION} की फ़ीस AFRC काउंसलिंग से पहले घोषित करेगा; तब तक कहीं भी दिखी ${OPEN_SESSION} की फ़ीस अनुमान है।`,
    },
    {
      kind: "text",
      eyebrow: "हॉस्टल और मेस",
      title: "हॉस्टल का खर्च",
      accent: "ट्यूशन से अलग।",
      paras: [
        "कैंपस में लड़कों का हॉस्टल है: रहने का खर्च ₹12,000 प्रति वर्ष (एक बार, वापस नहीं होता) और मेस ₹4,000 प्रति माह, एडवांस में। मेस पूरी तरह शाकाहारी है, दिन में तीन बार खाना।",
        "लड़कियों का हॉस्टल ट्रस्ट की योजना में है; अभी छात्राएँ डे-स्कॉलर के रूप में पढ़ती हैं।",
      ],
      links: [{ label: "हॉस्टल की जानकारी (अंग्रेज़ी में)", href: "/hostel" }],
    },
    {
      kind: "cards",
      eyebrow: "स्कॉलरशिप",
      title: "ज़्यादातर छात्र",
      accent: "कम फ़ीस देते हैं।",
      intro: "UP सरकार की पोस्ट-मैट्रिक स्कॉलरशिप और BIPE ट्रस्ट की छूट — दोनों एक साथ मिल सकती हैं।",
      cards: [
        { meta: "UP सरकार", title: "पोस्ट-मैट्रिक स्कॉलरशिप", body: `SC और ST छात्रों को पूरी ट्यूशन (₹${FEE}) वापस मिलती है; OBC, EWS और अल्पसंख्यक छात्रों को आंशिक, राज्य की आय-सीमा के अनुसार। आवेदन scholarship.up.gov.in पर।`, link: { label: "scholarship.up.gov.in", href: "https://scholarship.up.gov.in/" } },
        { meta: "BIPE ट्रस्ट", title: "50% ट्यूशन छूट", body: `${ENTRANCE_EXAM} में टॉप 2,000 ऑल-इंडिया रैंक पर — ट्यूशन ₹${inr(FEE_NUM / 2)} प्रति वर्ष रह जाती है। फ़ीस जमा करते समय रैंक कार्ड दिखाएँ।` },
        { meta: "BIPE ट्रस्ट", title: "10% ट्यूशन छूट", body: "कक्षा 10 में 90% या उससे ज़्यादा अंक लाने वाले छात्रों के लिए।" },
      ],
      links: [{ label: "स्कॉलरशिप की पूरी जानकारी (अंग्रेज़ी में)", href: "/scholarships" }],
    },
    {
      kind: "cards",
      eyebrow: "भुगतान",
      title: "जैसे आपके लिए",
      accent: "आसान हो।",
      intro: "ट्यूशन हर साल, उस साल की पढ़ाई शुरू होने से पहले जमा होती है। हर भुगतान की रसीद मिलती है — स्कॉलरशिप के दावे के लिए इसे संभालकर रखें।",
      cards: [
        { title: "UPI", body: "GPay, PhonePe, Paytm" },
        { title: "नेट बैंकिंग", body: "किसी भी भारतीय बैंक से" },
        { title: "क्रेडिट / डेबिट कार्ड", body: "Visa, Mastercard, RuPay" },
        { title: "डिमांड ड्राफ़्ट", body: "संस्थान के नाम" },
        { title: "नकद", body: "कैंपस के अकाउंट्स ऑफ़िस में" },
      ],
    },
    {
      kind: "table",
      eyebrow: "रिफ़ंड नियम",
      title: "लिखित और",
      accent: "पहले से तय।",
      head: ["कब नाम वापस लिया", "वापसी"],
      rows: [
        ["आवेदन के एक सप्ताह के भीतर", "100% — बिना किसी सवाल के"],
        ["एक सप्ताह के बाद, पर कक्षाएँ शुरू होने से पहले", "50%"],
        ["कक्षाएँ शुरू होने के एक सप्ताह के भीतर", "10%"],
      ],
      note: "रिफ़ंड 30 कार्य-दिवस में प्रोसेस होता है। कॉशन मनी कोर्स पूरा होने पर वापस मिलती है।",
    },
  ],
  faqs: [
    { q: "BIPE की सालाना फ़ीस कितनी है?", a: `${CLOSED_SESSION} में AFRC से स्वीकृत ट्यूशन ₹${FEE} प्रति वर्ष थी — हर ब्रांच के लिए एक जैसी। ${OPEN_SESSION} की फ़ीस AFRC काउंसलिंग से पहले घोषित करेगा। हॉस्टल (₹12,000 प्रति वर्ष) और मेस (₹4,000 प्रति माह) अलग हैं।` },
    { q: "क्या फ़ीस में कोई छिपा हुआ शुल्क या डोनेशन है?", a: "बिल्कुल नहीं। BIPE AFRC से स्वीकृत और AICTE की निगरानी में है, और पूरी फ़ीस इसी पेज पर सार्वजनिक है। कोई कैपिटेशन फ़ीस, कोई डोनेशन, कोई बिना रसीद नकद भुगतान नहीं।" },
    { q: "पूरे तीन साल के डिप्लोमा का खर्च कितना है?", a: `केवल ट्यूशन: ₹${FEE} × 3 = ₹${inr(FEE_NUM * 3)} — लिस्टिंग वेबसाइटों के ₹1,00,800 जैसे आँकड़े उनका अनुमान हैं, AFRC का नहीं। परीक्षा, लाइब्रेरी जैसे छोटे हिस्से BTEUP/AICTE के नियमों के अनुसार अलग से। हॉस्टल में रहने वालों के लिए रहने और मेस का खर्च अलग है। स्कॉलरशिप और छूट से असल खर्च अक्सर काफ़ी कम हो जाता है।` },
    { q: "क्या SC/ST छात्रों की फ़ीस वापस मिलती है?", a: `हाँ। UP सरकार की पोस्ट-मैट्रिक स्कॉलरशिप में आय-सीमा के भीतर SC और ST छात्रों को पूरी ट्यूशन वापस मिलती है। फ़ीस पहले जमा होती है, फिर scholarship.up.gov.in से रकम वापस आती है।` },
    { q: "फ़ीस कैसे जमा करें?", a: "UPI, नेट बैंकिंग, क्रेडिट/डेबिट कार्ड, डिमांड ड्राफ़्ट या कैंपस के अकाउंट्स ऑफ़िस में नकद। हर भुगतान की रसीद मिलती है।" },
  ],
};

// ── Varanasi colleges (Dec 2026) — twin of /polytechnic-colleges-in-varanasi.
// The list, ratings and dates come from lib/varanasiColleges.ts; the
// "highest rating" line is true only while that data says so.
const BIPE_RATING_HI = (() => {
  const r = bipeRating();
  if (!r) return null;
  const base = `Google पर ${r.reviews} रिव्यू से ${r.stars} रेटिंग`;
  return r.soleTop
    ? `${base} — ऊपर की सूची में 30 से ज़्यादा रिव्यू वाले कॉलेजों में सबसे ऊँची (${RATINGS_CHECKED_ON_HI})।`
    : `${base} (${RATINGS_CHECKED_ON_HI})।`;
})();

const varanasiColleges: HindiPageData = {
  key: "hiVaranasiColleges",
  crumb: "वाराणसी के पॉलिटेक्निक कॉलेज",
  ...common,
  eyebrow: `वाराणसी ज़िला · ${ENTRANCE_EXAM} · ${CHECKED_ON_HI} को जाँचा`,
  h1: "वाराणसी के पॉलिटेक्निक कॉलेज —",
  h1Accent: "पूरी सूची, आमने-सामने।",
  lead: `वाराणसी ज़िले के ${COLLEGES.length} पॉलिटेक्निक में JEECUP 2026 की काउंसलिंग से इंजीनियरिंग डिप्लोमा में एडमिशन हुआ: ${GOVT_COUNT} सरकारी (राजकीय पॉलिटेक्निक कुरु पिंडरा और राजकीय महिला पॉलिटेक्निक) और ${PRIVATE_COUNT} निजी, जिनमें BIPE (कोड ${INSTITUTE_CODE}) शामिल है। नीचे हर कॉलेज का JEECUP कोड, उसकी असली ब्रांच, फ़ीस का हिसाब और कॉलेज चुनने का तरीका है। सत्र ${OPEN_SESSION} का एडमिशन ${ENTRANCE_EXAM} से होगा; फ़ॉर्म ${REG_CLOSES} तक खुला है।`,
  facts: [
    { label: "पॉलिटेक्निक", value: String(COLLEGES.length), sub: "JEECUP 2026 काउंसलिंग में" },
    { label: "सरकारी", value: String(GOVT_COUNT), sub: "दोनों में सिर्फ़ दो-दो इंजीनियरिंग ब्रांच" },
    { label: "निजी", value: String(PRIVATE_COUNT), sub: "हर एक की AFRC से तय फ़ीस" },
    { label: "BIPE का कोड", value: INSTITUTE_CODE, sub: `${BRANCH_COUNT} ब्रांच · ${PUBLIC_SEATS} सीटें`, href: "/hi/admission" },
  ],
  blocks: [
    {
      kind: "table",
      eyebrow: "सूची · JEECUP 2026 काउंसलिंग",
      title: "कोड, प्रकार और",
      accent: "ब्रांच।",
      intro: `ब्रांच वही हैं जो हर कॉलेज ने JEECUP 2026 की काउंसलिंग में 10वीं के बाद वाले इंजीनियरिंग डिप्लोमा के लिए असल में दीं (JEECUP की ओपनिंग-क्लोज़िंग रैंक रिपोर्ट से)। BIPE की पंक्ति में उसकी ${OPEN_SESSION} की ब्रांच हैं। चॉइस फ़िलिंग में कॉलेज जल्दी खोजने के लिए कोड इस्तेमाल करें।`,
      head: ["कोड", "कॉलेज", "प्रकार", "Google रेटिंग", "इंजीनियरिंग ब्रांच"],
      rows: COLLEGES.map((c) => [
        c.code,
        `${c.nameHi} — ${c.areaHi}`,
        c.typeHi,
        c.rating ? `${c.rating.stars.toFixed(1)} ★ (${c.rating.reviews.toLocaleString("en-IN")})` : (c.googleStatusHi ?? "—"),
        c.noteHi ? `${c.branchesHi}। ${c.noteHi}` : c.branchesHi,
      ]),
      note: `स्रोत: JEECUP 2026 ओपनिंग-क्लोज़िंग रैंक रिपोर्ट (jeecup.admissions.nic.in), ${CHECKED_ON_HI} को पढ़ी गई। Google रेटिंग (कोष्ठक में रिव्यू की संख्या) और लिस्टिंग की स्थिति ${RATINGS_CHECKED_ON_HI} को Google पर जैसी दिखी। BTEUP की वाराणसी सूची में ${joinHi(NOT_IN_2026_REPORT.map((c) => `${c.nameHi} (${c.code})`))} के नाम भी हैं, जो JEECUP की 2026 रिपोर्ट में नहीं आए — उनकी मौजूदा ब्रांच सीधे उनसे पूछें। ज़िले के फ़ार्मेसी (D.Pharm) कॉलेज इस सूची में नहीं हैं।`,
    },
    {
      kind: "cards",
      eyebrow: "फ़ीस",
      title: "एक साल का",
      accent: "खर्च।",
      cards: [
        { meta: "सरकारी पॉलिटेक्निक", title: "₹12,000–22,000", body: "प्रति वर्ष, राज्य सरकार तय करती है।" },
        { meta: "निजी पॉलिटेक्निक", title: "AFRC से तय", body: "हर कॉलेज की अलग स्वीकृत फ़ीस — लिखित में माँगें।" },
        { meta: "BIPE", title: `₹${FEE}`, body: `प्रति वर्ष (${CLOSED_SESSION}), हर ब्रांच में एक जैसी। तीन साल की ट्यूशन ₹${inr(FEE_NUM * 3)}।`, link: { label: "BIPE की पूरी फ़ीस", href: "/hi/fees" } },
      ],
      links: [{ label: "स्कॉलरशिप (अंग्रेज़ी में)", href: "/scholarships" }, { label: "निजी बनाम सरकारी पॉलिटेक्निक (अंग्रेज़ी में)", href: "/private-vs-government-polytechnic" }],
    },
    {
      kind: "steps",
      eyebrow: "कॉलेज कैसे चुनें",
      title: "चॉइस फ़िलिंग से पहले",
      accent: "छह जाँच।",
      steps: [
        { title: "पहले अपनी ब्रांच देखें", body: "यहाँ के दोनों सरकारी पॉलिटेक्निक में सिर्फ़ दो-दो इंजीनियरिंग ब्रांच हैं, और कंप्यूटर साइंस किसी में नहीं। जो ब्रांच आप चाहते हैं वह किसी कॉलेज की पंक्ति में नहीं है, तो कोई भी रैंक वहाँ वह सीट नहीं दिलाएगी।" },
        { title: "अपनी रैंक को लेकर ईमानदार रहें", body: "सरकारी सीटें जल्दी भर जाती हैं। JEECUP 2026 में राजकीय पॉलिटेक्निक कुरु पिंडरा की इलेक्ट्रिकल ब्रांच राउंड 1 में ओपन श्रेणी (UP के अभ्यर्थी) के लिए रैंक 1,691 पर बंद हुई, और राउंड 7 तक 7,782 पर। निजी सीटें बाद के राउंड तक मिलती रहती हैं।" },
        { title: "रोज़ के आने-जाने का हिसाब लगाएँ", body: "इनमें से कई कॉलेज शहर से बाहर हैं — फूलपुर, बाबतपुर, कैथी और पिंडरा में। घर से बस या ट्रेन का रास्ता देखें, या यह कि कॉलेज के हॉस्टल में सच में कमरा मिलेगा या नहीं।" },
        { title: "फ़ीस लिखित में लें", body: "हर निजी पॉलिटेक्निक की ट्यूशन राज्य की फ़ीस समिति (AFRC) से स्वीकृत होती है। अपने सत्र की स्वीकृत राशि लिखित में माँगें, और तुलना से पहले UP पोस्ट-मैट्रिक स्कॉलरशिप की अपनी पात्रता देख लें।" },
        { title: "प्लेसमेंट का सबूत माँगें", body: "पूछें कि पिछले साल आपकी ब्रांच से किन कंपनियों ने कितने छात्र लिए — ऐसे नाम जिन्हें आप जाँच सकें, प्रतिशत नहीं।" },
        { title: "सूची में डालने से पहले जाकर देखें", body: "वर्कशॉप और लैब घूमें, एक क्लास में बैठें, और पढ़ रहे छात्रों से बात करें। आधे दिन के दौरे से ज़्यादातर शंकाएँ मिट जाती हैं।" },
      ],
    },
    {
      kind: "text",
      eyebrow: "BIPE कहाँ है",
      title: "BIPE, फूलपुर —",
      accent: `कोड ${INSTITUTE_CODE}।`,
      paras: [
        `${BRANCH_COUNT} ब्रांच, ${PUBLIC_SEATS} सीटें: ${joinHi(PUBLIC_BRANCHES.map((b) => `${branchShortHi(b.hi)} (${b.seats})`))}।`,
        ...(BIPE_RATING_HI ? [BIPE_RATING_HI] : []),
        `AFRC से स्वीकृत ट्यूशन ₹${FEE} प्रति वर्ष (${CLOSED_SESSION}), हर ब्रांच में एक जैसी। AICTE से मान्यता, BTEUP से संबद्ध, कैंपस में लड़कों का हॉस्टल।`,
      ],
      links: [
        { label: "एडमिशन की तारीखें और स्टेप", href: "/hi/admission" },
        { label: "पिछले साल की क्लोज़िंग रैंक: BIPE बनाम सरकारी (अंग्रेज़ी में)", href: "/jeecup-cutoff-2026-bipe-vs-government" },
        { label: "कैंपस देखने आएँ (अंग्रेज़ी में)", href: "/visit" },
      ],
    },
  ],
  faqs: [
    { q: "वाराणसी में कितने पॉलिटेक्निक कॉलेज हैं?", a: `JEECUP 2026 की काउंसलिंग में वाराणसी ज़िले के ${COLLEGES.length} पॉलिटेक्निक ने इंजीनियरिंग डिप्लोमा में एडमिशन दिया: ${GOVT_COUNT} सरकारी और ${PRIVATE_COUNT} निजी, जिनमें BIPE (कोड ${INSTITUTE_CODE}) शामिल है। बोर्ड की सूची में इंजीनियरिंग कोर्स वाले तीन और संस्थान हैं जो JEECUP की 2026 रैंक रिपोर्ट में नहीं आए, और ज़िले में कई फ़ार्मेसी (D.Pharm) कॉलेज भी हैं।` },
    { q: "वाराणसी में सरकारी पॉलिटेक्निक कौन से हैं?", a: "दो: राजकीय पॉलिटेक्निक, कुरु पिंडरा (JEECUP कोड 4478 — इलेक्ट्रिकल इंजीनियरिंग और टेक्सटाइल टेक्नोलॉजी) और राजकीय महिला पॉलिटेक्निक, वाराणसी (कोड 4401 — इलेक्ट्रॉनिक्स इंजीनियरिंग और इन्फ़ॉर्मेशन टेक्नोलॉजी, केवल छात्राओं के लिए)।" },
    { q: "क्या वाराणसी में कंप्यूटर साइंस के लिए कोई सरकारी पॉलिटेक्निक है?", a: "JEECUP 2026 में वाराणसी ज़िले के किसी सरकारी पॉलिटेक्निक ने कंप्यूटर साइंस एंड इंजीनियरिंग में एडमिशन नहीं दिया; महिला पॉलिटेक्निक में इन्फ़ॉर्मेशन टेक्नोलॉजी है। कंप्यूटर साइंस कई निजी पॉलिटेक्निक में है, BIPE में भी।" },
    { q: "वाराणसी के पॉलिटेक्निक में एडमिशन कैसे लें?", a: `${ENTRANCE_EXAM} से: ${REG_CLOSES} तक फ़ॉर्म भरें, परीक्षा दें (${EXAM}), फिर काउंसलिंग में कॉलेज और ब्रांच उनके कोड से चुनें। BIPE का कोड ${INSTITUTE_CODE} है।` },
    { q: "वाराणसी के पॉलिटेक्निक कॉलेजों की फ़ीस कितनी है?", a: `सरकारी पॉलिटेक्निक में लगभग ₹12,000–22,000 प्रति वर्ष। हर निजी पॉलिटेक्निक की ट्यूशन राज्य की फ़ीस समिति (AFRC) से स्वीकृत होती है; BIPE की ₹${FEE} प्रति वर्ष (${CLOSED_SESSION}) है, हर ब्रांच में एक जैसी।` },
    { q: "वाराणसी का सबसे अच्छा पॉलिटेक्निक कॉलेज कौन सा है?", a: "वाराणसी के पॉलिटेक्निक की कोई आधिकारिक रैंकिंग नहीं है। अपनी ब्रांच, अपनी JEECUP रैंक, स्वीकृत फ़ीस, आने-जाने या हॉस्टल, और जाँचे जा सकने वाले प्लेसमेंट रिकॉर्ड के हिसाब से चुनें — और चॉइस भरने से पहले कॉलेज जाकर देखें।" },
  ],
};

const courses: HindiPageData = {
  key: "hiCourses",
  crumb: "कोर्स",
  ...common,
  eyebrow: `कोर्स · सत्र ${OPEN_SESSION}`,
  h1: `BTEUP की ${BRANCH_COUNT} ब्रांच।`,
  h1Accent: "तीन साल में करियर।",
  lead: `AICTE से मान्यता प्राप्त डिप्लोमा कोर्स, AFRC से तय ट्यूशन (${CLOSED_SESSION} में ₹${FEE} प्रति वर्ष) और ${BRANCH_COUNT} ब्रांच में कुल ${PUBLIC_SEATS} सीटें। हर ब्रांच BTEUP से संबद्ध है; पढ़ाई एक ही फूलपुर कैंपस में और एक जैसी मेंटर व्यवस्था में होती है।`,
  facts: [
    { label: "ब्रांच", value: String(BRANCH_COUNT), sub: joinHi(PUBLIC_BRANCHES.map((b) => branchShortHi(b.hi))) },
    { label: "कुल सीटें", value: String(PUBLIC_SEATS) },
    { label: "अवधि", value: "3 साल", sub: "6 सेमेस्टर" },
    { label: "योग्यता", value: "10वीं पास", sub: "गणित और विज्ञान के साथ" },
  ],
  blocks: [
    {
      kind: "cards",
      eyebrow: "ब्रांच",
      title: "अपनी ब्रांच",
      accent: "चुनें।",
      intro: `सबकी फ़ीस एक जैसी (${CLOSED_SESSION} में ₹${FEE} प्रति वर्ष) और डिप्लोमा भी एक जैसा — BTEUP का।`,
      cards: branchCards,
    },
    {
      kind: "cards",
      eyebrow: "डिप्लोमा के बाद",
      title: "आगे के",
      accent: "तीन रास्ते।",
      intro: "BTEUP का डिप्लोमा इंजीनियरिंग का तेज़ रास्ता है। यह तीन अलग दरवाज़े खोलता है।",
      cards: [
        { meta: "उद्योग", title: "कंपनियों में नौकरी", body: "ऑटोमोबाइल, इन्फ्रास्ट्रक्चर, इलेक्ट्रिकल और प्रोसेस-प्लांट में शॉप-फ़्लोर और फ़ील्ड इंजीनियर। Mahindra, Tata Steel, BEL, Wipro, Mumbai Metro, Asian Paints, JCB, Amul, Mother Dairy जैसी कंपनियाँ हमारे छात्रों को लेती हैं।" },
        { meta: "सरकारी", title: "डिप्लोमा से सरकारी नौकरी", body: "BTEUP डिप्लोमा से SSC JE, RRB JE, UPPCL, रेलवे लोको पायलट, UP PWD और सेना की तकनीकी भर्तियों की पात्रता मिलती है। हर साल BIPE के पूर्व छात्र इन्हें पास करते हैं।" },
        { meta: "आगे पढ़ाई", title: "B.Tech का रास्ता", body: "डिप्लोमा के बाद B.Tech के दूसरे साल में लेटरल एंट्री का रास्ता खुला रहता है — यानी नौकरी या आगे की पढ़ाई, दोनों विकल्प।", link: guide("diploma-ke-baad-btech-aktu-lateral-entry-2026", "डिप्लोमा के बाद B.Tech (हिंदी गाइड)") },
      ],
    },
    {
      kind: "steps",
      eyebrow: "ब्रांच कैसे चुनें",
      title: "रैंक नहीं,",
      accent: "रुचि से चुनें।",
      steps: [
        { title: "जो बनाना पसंद है, वही चुनें", body: "सिविल और इलेक्ट्रिकल की कट-ऑफ़ सबसे ऊँची नहीं होती, फिर भी इनमें UP में भर्ती के मज़बूत रास्ते हैं। सोचिए, अगले तीन साल किस वर्कशॉप में बिताना चाहते हैं।" },
        { title: "सीटों की संख्या देखें", body: PUBLIC_BRANCHES.map((b) => `${branchShortHi(b.hi)} ${b.seats}`).join(", ") + " — बड़े बैच का मतलब बड़ा पूर्व-छात्र नेटवर्क।" },
        { title: "लैब देखें, कट-ऑफ़ नहीं", body: "जिस लैब में ब्रांच पढ़ाई जाती है, उसे एक बार ज़रूर देखें। CNC मशीन, सर्वे उपकरण या नेटवर्किंग रैक पर बिताए तीन साल ही आपको इंजीनियर बनाते हैं।" },
        { title: "किसी मौजूदा छात्र से बात करें", body: "काउंसलिंग से पहले एडमिशन टीम आपको WhatsApp पर उसी ब्रांच के छात्र से मिलवा सकती है — लैब, मेस और प्लेसमेंट की असली बात, आपकी भाषा में।" },
      ],
      links: [guide("polytechnic-me-kaun-si-branch-best-hai-2026", "पॉलिटेक्निक में कौन सी ब्रांच सबसे अच्छी है")],
    },
  ],
  faqs: [
    { q: "BIPE में कौन-कौन से पॉलिटेक्निक कोर्स हैं?", a: `${BRANCH_COUNT} डिप्लोमा ब्रांच: ${joinHi(PUBLIC_BRANCHES.map((b) => b.hi))}। सभी BTEUP से संबद्ध और तीन साल (6 सेमेस्टर) की।` },
    { q: "किस ब्रांच में कितनी सीटें हैं?", a: PUBLIC_BRANCHES.map((b) => `${b.hi} — ${b.seats}`).join("; ") + `। कुल ${PUBLIC_SEATS} सीटें।` },
    { q: "क्या हर ब्रांच की फ़ीस अलग है?", a: `नहीं। ${CLOSED_SESSION} में हर ब्रांच की ट्यूशन ₹${FEE} प्रति वर्ष थी — AFRC से स्वीकृत।` },
    { q: "पॉलिटेक्निक डिप्लोमा कितने साल का होता है?", a: "कक्षा 10 के बाद तीन साल (6 सेमेस्टर)। कक्षा 12 के बाद लेटरल एंट्री से सीधे दूसरे साल में प्रवेश का रास्ता JEECUP ग्रुप K है।" },
    { q: "कौन सी ब्रांच सबसे अच्छी है?", a: "कोई एक ब्रांच सबके लिए सबसे अच्छी नहीं होती। जिस काम में रुचि है — कंप्यूटर, निर्माण, बिजली या मशीनें — वही चुनें। तय न कर पाएँ तो एडमिशन टीम से WhatsApp पर बात करें।" },
  ],
};

const contact: HindiPageData = {
  key: "hiContact",
  crumb: "संपर्क",
  ...common,
  eyebrow: "संपर्क",
  h1: "हमसे बात करें —",
  h1Accent: "हिंदी या अंग्रेज़ी में।",
  lead: "WhatsApp, फ़ोन या ईमेल — जो आपको आसान लगे। हम सोमवार से शनिवार 24 घंटे के भीतर जवाब देते हैं। कोई IVR या मशीनी जवाब नहीं, सीधे एडमिशन टीम से बात।",
  facts: [
    { label: "फ़ोन (एडमिशन)", value: C.phone, sub: "अभिभावकों के लिए सबसे आसान", href: `tel:${C.phone}` },
    { label: "WhatsApp", value: C.whatsappPhone, sub: "सबसे तेज़ जवाब", href: C.whatsapp },
    { label: "ईमेल", value: C.email, sub: "एक कार्य-दिवस में जवाब", href: `mailto:${C.email}` },
    { label: "ऑफ़िस का समय", value: "सोम–शनि", sub: "सुबह 9 से शाम 5 बजे" },
  ],
  blocks: [
    {
      kind: "cards",
      eyebrow: "तीन तरीके",
      title: "जो आपको",
      accent: "आसान लगे।",
      intro: "तीनों रास्ते एक ही एडमिशन टीम तक पहुँचते हैं।",
      cards: [
        { meta: "सबसे तेज़", title: "WhatsApp", body: `ऑफ़िस समय में कुछ ही मिनटों में जवाब। मार्कशीट की फ़ोटो और वॉइस नोट भी भेज सकते हैं। नंबर: ${C.whatsappPhone}`, link: { label: "चैट शुरू करें", href: C.whatsapp } },
        { meta: "अभिभावकों के लिए", title: "फ़ोन", body: `टाइप करने की जगह बात करना पसंद हो तो सीधे एडमिशन सेल को कॉल करें: ${C.phone}`, link: { label: "अभी कॉल करें", href: `tel:${C.phone}` } },
        { meta: "लिखित रिकॉर्ड के लिए", title: "ईमेल", body: `लंबे सवाल, दस्तावेज़ और औपचारिक पत्राचार के लिए: ${C.email}`, link: { label: "ईमेल लिखें", href: `mailto:${C.email}` } },
      ],
    },
    {
      kind: "text",
      eyebrow: "पता",
      title: "कैसे",
      accent: "पहुँचें।",
      paras: [
        `${ADDRESS_HI}। कैंपस NH-56 से फूलपुर–परसरा रोड पर, गजोखर गाँव में है।`,
        "वाराणसी कैंट रेलवे स्टेशन से लगभग 14 किमी — ऑटो या कैब से करीब 35 मिनट। खालिसपुर रेलवे स्टेशन 1.8 किमी और लाल बहादुर शास्त्री एयरपोर्ट 14.1 किमी दूर है।",
        "निकलने से पहले WhatsApp कर दें — टीम आपके ड्राइवर को कैंपस की लोकेशन भेज देगी।",
      ],
      links: [
        { label: "Google Maps पर रास्ता देखें", href: MAPS_URL },
        { label: "कैंपस विज़िट बुक करें (अंग्रेज़ी में)", href: "/visit" },
      ],
    },
    {
      kind: "text",
      eyebrow: "ऑफ़िस का समय",
      title: OFFICE_HOURS_HI + "।",
      paras: [
        "ऑफ़िस समय के बाद आए WhatsApp संदेशों का जवाब अगले कार्य-दिवस की सुबह सबसे पहले दिया जाता है।",
        `शिकायत के लिए: ${C.emailGrievance} · एंटी-रैगिंग: ${C.emailAntiRagging}`,
      ],
    },
  ],
  faqs: [
    { q: "BIPE का WhatsApp नंबर क्या है?", a: `${C.whatsappPhone}। कॉल के लिए एडमिशन का नंबर ${C.phone} है।` },
    { q: "वाराणसी कैंट से BIPE कैसे पहुँचें?", a: "कैंट से कैंपस लगभग 14 किमी है — ऑटो या ऐप-कैब से करीब 35 मिनट। निकलने से पहले WhatsApp करें, टीम लोकेशन भेज देगी।" },
    { q: "क्या कैंपस देखने आ सकते हैं?", a: "हाँ, सोमवार से शनिवार सुबह 9 से शाम 5 बजे के बीच। आकर फ़ैकल्टी से मिलें, लैब देखें और मौजूदा छात्रों से बात करें।" },
    { q: "जवाब कितनी देर में मिलता है?", a: "सभी माध्यमों पर 24 घंटे के भीतर (सोमवार–शनिवार)। WhatsApp पर ऑफ़िस समय में अक्सर कुछ ही मिनटों में।" },
    { q: "क्या हिंदी में बात कर सकते हैं?", a: "हाँ। एडमिशन टीम फ़ोन और WhatsApp — दोनों पर हिंदी और अंग्रेज़ी में बात करती है।" },
  ],
};

export const HI_PAGES: Record<HindiPageKey, HindiPageData> = {
  hiHome: home,
  hiAdmission: admission,
  hiFees: fees,
  hiCourses: courses,
  hiContact: contact,
  hiVaranasiColleges: varanasiColleges,
};
