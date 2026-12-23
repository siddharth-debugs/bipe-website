/**
 * Polytechnic colleges in Varanasi district — the one list behind
 * /polytechnic-colleges-in-varanasi (English) and
 * /hi/polytechnic-college-varanasi (Hindi, Dec 2026).
 *
 * Source of the list and the branches: JEECUP's 2026 opening & closing rank
 * report (jeecup.admissions.nic.in), which shows every Group A (after-10th)
 * branch each institute actually allotted in 2026 counselling. Read and
 * cross-checked on 2 Dec 2026.
 *
 * Deliberately NOT used: the BTEUP institute search. The owner says the
 * board's institute data is out of date (2 Dec 2026) — BIPE's own record
 * there lists branches it no longer admits to, and its "TOTAL SEATS" column
 * does not match the sanctioned intake. See project memory
 * "BTEUP website data is out of date". So no other college's seat count is
 * shown, and the three engineering institutes that appear on BTEUP's list
 * but not in the 2026 report are only named, without branches.
 *
 * BIPE's row comes from lib/data.ts (PUBLIC_BRANCHES), i.e. the 2027-28
 * offering, not from the 2026 report. Neither JEECUP nor BTEUP publishes
 * per-institute fees, so both pages give the government band already used
 * across the site and BIPE's own AFRC fee — never another college's fee.
 *
 * Refresh the list after JEECUP 2027 counselling (the rank report is usually
 * out by August).
 *
 * Google ratings: each college's Google Maps listing, read 3 Dec 2026 (SHEAT
 * and SAMS: their polytechnic/main listing, not the smaller second
 * listings). Ratings move daily — refresh them with the JEECUP 2027 update,
 * and keep the dates below in step. Sri Bhagwat: no listing could be
 * confirmed, so no rating.
 *
 * Hindi fields (`*Hi`) are transliterations of the same facts; a college
 * added in one language must be added in both — the type makes that
 * impossible to forget.
 */
import { PUBLIC_BRANCHES, PUBLIC_SEATS } from "@/lib/data";
import { OPEN_SESSION } from "@/lib/admissionSeason";
import { branchShortHi } from "@/lib/hindi";

/** When the JEECUP 2026 rank report was read. */
export const CHECKED_ON = "2 December 2026";
export const CHECKED_ON_HI = "2 दिसंबर 2026";
/** When the Google ratings and listing statuses in the table were read. */
export const RATINGS_CHECKED_ON = "3 December 2026";
export const RATINGS_CHECKED_ON_HI = "3 दिसंबर 2026";

export interface College {
  code: string;
  name: string;
  nameHi: string;
  area: string;
  areaHi: string;
  type: string;
  typeHi: string;
  branches: string;
  branchesHi: string;
  note?: string;
  noteHi?: string;
  /** Google Maps rating as shown on RATINGS_CHECKED_ON (stars, number of reviews). */
  rating?: { stars: number; reviews: number };
  /** Shown instead of a rating when Google shows the listing's status (owner: show it). */
  googleStatus?: string;
  googleStatusHi?: string;
}

const BIPE_BRANCHES = PUBLIC_BRANCHES.map((b) => b.name).join(" · ");
const BIPE_BRANCHES_HI = PUBLIC_BRANCHES.map((b) => branchShortHi(b.hi)).join(" · ");
const CLOSED = "Shown as temporarily closed on Google";
const CLOSED_HI = "Google पर अस्थायी रूप से बंद दिखता है";

export const COLLEGES: College[] = [
  {
    code: "4478",
    rating: { stars: 3.9, reviews: 21 },
    name: "Government Polytechnic, Kuru Pindra",
    nameHi: "राजकीय पॉलिटेक्निक, कुरु पिंडरा",
    area: "Pindra",
    areaHi: "पिंडरा",
    type: "Government",
    typeHi: "सरकारी",
    branches: "Electrical Engineering · Textile Technology",
    branchesHi: "इलेक्ट्रिकल · टेक्सटाइल टेक्नोलॉजी",
  },
  {
    code: "4401",
    rating: { stars: 4.1, reviews: 374 },
    name: "Government Girls Polytechnic, Varanasi",
    nameHi: "राजकीय महिला पॉलिटेक्निक, वाराणसी",
    area: "Varanasi",
    areaHi: "वाराणसी",
    type: "Government · girls only",
    typeHi: "सरकारी · केवल छात्राएँ",
    branches: "Electronics Engineering · Information Technology",
    branchesHi: "इलेक्ट्रॉनिक्स · इन्फ़ॉर्मेशन टेक्नोलॉजी",
    note: "Also admits to Fashion Designing & Garment Technology and Textile Design (non-engineering diplomas).",
    noteHi: "फ़ैशन डिज़ाइनिंग एंड गारमेंट टेक्नोलॉजी और टेक्सटाइल डिज़ाइन (गैर-इंजीनियरिंग डिप्लोमा) में भी एडमिशन।",
  },
  {
    code: "4455",
    rating: { stars: 4.5, reviews: 447 },
    name: "Banaras Institute of Polytechnic & Engineering (BIPE)",
    nameHi: "बनारस इंस्टीट्यूट ऑफ़ पॉलिटेक्निक एंड इंजीनियरिंग (BIPE)",
    area: "Gajokhar, Phoolpur",
    areaHi: "गजोखर, फूलपुर",
    type: "Private",
    typeHi: "निजी",
    branches: BIPE_BRANCHES,
    branchesHi: BIPE_BRANCHES_HI,
    note: `BIPE's ${OPEN_SESSION} branches — ${PUBLIC_SEATS} seats in all.`,
    noteHi: `BIPE की ${OPEN_SESSION} की ब्रांच — कुल ${PUBLIC_SEATS} सीटें।`,
  },
  {
    code: "4439",
    rating: { stars: 3.8, reviews: 560 },
    name: "Ambition Institute of Technology",
    nameHi: "एम्बिशन इंस्टीट्यूट ऑफ़ टेक्नोलॉजी",
    area: "G.T. Road, Padao",
    areaHi: "जी.टी. रोड, पड़ाव",
    type: "Private",
    typeHi: "निजी",
    branches:
      "Civil · Electrical · Electronics · Mechanical (Production) · Mechanical (Automobile) · Chemical · Computer Science & Engineering · Information Technology",
    branchesHi:
      "सिविल · इलेक्ट्रिकल · इलेक्ट्रॉनिक्स · मैकेनिकल (प्रोडक्शन) · मैकेनिकल (ऑटोमोबाइल) · केमिकल · कंप्यूटर साइंस · इन्फ़ॉर्मेशन टेक्नोलॉजी",
  },
  {
    code: "4496",
    googleStatus: CLOSED,
    googleStatusHi: CLOSED_HI,
    name: "Dr. Vijay Institute of Education & Technology",
    nameHi: "डॉ. विजय इंस्टीट्यूट ऑफ़ एजुकेशन एंड टेक्नोलॉजी",
    area: "Bhandaha Kala, Kaithi",
    areaHi: "भंदहा कला, कैथी",
    type: "Private · minority",
    typeHi: "निजी · अल्पसंख्यक",
    branches: "Civil · Electrical · Mechanical (Production)",
    branchesHi: "सिविल · इलेक्ट्रिकल · मैकेनिकल (प्रोडक्शन)",
  },
  {
    code: "4841",
    googleStatus: CLOSED,
    googleStatusHi: CLOSED_HI,
    name: "Raj Polytechnic",
    nameHi: "राज पॉलिटेक्निक",
    area: "Siswa, Babatpur",
    areaHi: "सिसवा, बाबतपुर",
    type: "Private",
    typeHi: "निजी",
    branches:
      "Civil · Electrical · Electronics & Communication · Mechanical (Production) · Mechanical (Automobile)",
    branchesHi: "सिविल · इलेक्ट्रिकल · इलेक्ट्रॉनिक्स एंड कम्युनिकेशन · मैकेनिकल (प्रोडक्शन) · मैकेनिकल (ऑटोमोबाइल)",
  },
  {
    code: "4426",
    rating: { stars: 3.7, reviews: 6 },
    name: "SAMS Institute of Technology",
    nameHi: "SAMS इंस्टीट्यूट ऑफ़ टेक्नोलॉजी",
    area: "Shivpur Tarna, Babatpur Airport Road",
    areaHi: "शिवपुर तरना, बाबतपुर एयरपोर्ट रोड",
    type: "Private",
    typeHi: "निजी",
    branches: "Civil · Electrical · Mechanical (Production) · Computer Science & Engineering",
    branchesHi: "सिविल · इलेक्ट्रिकल · मैकेनिकल (प्रोडक्शन) · कंप्यूटर साइंस",
  },
  {
    code: "4468",
    rating: { stars: 3.8, reviews: 517 },
    name: "Saraswati Higher Education & Technical College of Engineering and Management (SHEAT)",
    nameHi: "सरस्वती हायर एजुकेशन एंड टेक्निकल कॉलेज (SHEAT)",
    area: "Airport Road, Babatpur",
    areaHi: "एयरपोर्ट रोड, बाबतपुर",
    type: "Private",
    typeHi: "निजी",
    branches:
      "Civil · Electrical · Mechanical (Production) · Mechanical (Automobile) · Computer Science & Engineering",
    branchesHi: "सिविल · इलेक्ट्रिकल · मैकेनिकल (प्रोडक्शन) · मैकेनिकल (ऑटोमोबाइल) · कंप्यूटर साइंस",
  },
  {
    code: "4488",
    name: "Sri Bhagwat Institute of Technology",
    nameHi: "श्री भगवत इंस्टीट्यूट ऑफ़ टेक्नोलॉजी",
    area: "Delhana, Mohan Sarai bypass",
    areaHi: "देल्हना, मोहन सराय बाईपास",
    type: "Private",
    typeHi: "निजी",
    branches: "Civil · Electrical · Mechanical · Mechanical (Production)",
    branchesHi: "सिविल · इलेक्ट्रिकल · मैकेनिकल · मैकेनिकल (प्रोडक्शन)",
  },
];

/** On BTEUP's list with engineering courses, but not in JEECUP's 2026 rank report. */
export const NOT_IN_2026_REPORT: { code: string; name: string; nameHi: string }[] = [
  { code: "4041", name: "Kashi Institute of Technology, Mirzamurad", nameHi: "काशी इंस्टीट्यूट ऑफ़ टेक्नोलॉजी, मिर्ज़ामुराद" },
  { code: "4442", name: "Baba Bindeshwari Singh Institute of Technology & Management, Murdaha", nameHi: "बाबा बिंदेश्वरी सिंह इंस्टीट्यूट ऑफ़ टेक्नोलॉजी एंड मैनेजमेंट, मुड़दहा" },
  { code: "4474", name: "M P School of Engineering, Bhagtua (lateral entry)", nameHi: "एम पी स्कूल ऑफ़ इंजीनियरिंग, भगतुआ (लेटरल एंट्री)" },
];

export const GOVT_COUNT = COLLEGES.filter((c) => c.type.startsWith("Government")).length;
export const PRIVATE_COUNT = COLLEGES.length - GOVT_COUNT;

/**
 * BIPE's Google rating, and whether it is the sole highest among the
 * colleges above with more than 30 reviews — so the "highest rating" claim
 * on both pages is true only while the rows say so.
 */
export function bipeRating(): { stars: string; reviews: string; soleTop: boolean } | null {
  const bipe = COLLEGES.find((c) => c.code === "4455");
  if (!bipe?.rating) return null;
  const wellReviewed = COLLEGES.filter((c) => c.rating && c.rating.reviews > 30);
  const topStars = Math.max(...wellReviewed.map((c) => c.rating!.stars));
  const soleTop =
    bipe.rating.reviews > 30 &&
    bipe.rating.stars === topStars &&
    wellReviewed.filter((c) => c.rating!.stars === topStars).length === 1;
  return { stars: bipe.rating.stars.toFixed(1), reviews: bipe.rating.reviews.toLocaleString("en-IN"), soleTop };
}
