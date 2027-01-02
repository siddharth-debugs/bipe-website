import type { BlogSection } from "@/lib/blogPosts";

/**
 * FAQ blocks for blog posts — rendered by app/(blog)/blog/[slug]/page.tsx.
 *
 * Added Dec 2026 for the posts Google Search Console shows getting the most
 * impressions inside AI answers (AI Overviews / AI Mode). Each FAQ is
 * published twice from the same strings: as a visible "Frequently asked
 * questions" block at the end of the post, and as FAQPage JSON-LD that AI
 * answers and Bing/Copilot can quote as clean question–answer pairs.
 *
 * Kept out of lib/blogPosts.ts on purpose, so FAQ edits never collide with
 * edits to the posts themselves.
 *
 * Two ways a post gets an FAQ:
 *
 *   BLOG_FAQS       — written here. The page renders them visibly AND as
 *                     JSON-LD.
 *   BODY_FAQ_SLUGS  — the post's own body already has an FAQ block (an h2
 *                     "Frequently asked questions" / "अक्सर पूछे जाने वाले
 *                     सवाल" followed by h3 question + p answer pairs). The
 *                     page adds only the JSON-LD, built from that block, so
 *                     the visible list is never duplicated.
 *
 * Rules for entries in BLOG_FAQS:
 *   - Every fact comes from the post's own text. No new numbers, dates or
 *     claims — if the post changes, change the FAQ with it.
 *   - Answer first: the first sentence answers the question. 1–3 sentences.
 *   - Plain text only (no HTML, no entities) — it is shown as text and is
 *     the JSON-LD verbatim.
 *   - Write in the post's own language: Hindi posts in Hindi, Hinglish in
 *     Hinglish, English in English.
 *   - ₹30,150 is always labelled 2026-27; never name UPCET/UPSEE as a
 *     lateral-entry exam; never present Dairy Engineering as offered.
 *     lib/blogFaqs.test.ts enforces these.
 */

export type BlogFaq = { q: string; a: string };

export const BLOG_FAQS: Record<string, BlogFaq[]> = {
  // ── Hindi ──────────────────────────────────────────────────────────
  "polytechnic-kya-hai-aur-kaise-kare": [
    {
      q: "पॉलिटेक्निक क्या है?",
      a: "पॉलिटेक्निक एक तकनीकी शिक्षा संस्थान है जहाँ 3 साल (6 सेमेस्टर) का इंजीनियरिंग डिप्लोमा कोर्स कराया जाता है — कक्षा से ज़्यादा समय workshop, lab और machine-shop में बीतता है। उत्तर प्रदेश में सभी पॉलिटेक्निक BTEUP से affiliated और AICTE से approved होते हैं, और प्रवेश JEECUP के माध्यम से होता है।",
    },
    {
      q: "पॉलिटेक्निक कितने साल का होता है?",
      a: "10वीं के बाद regular entry (JEECUP Group A) से पॉलिटेक्निक डिप्लोमा पूरे 3 साल यानी 6 सेमेस्टर का होता है, और आख़िरी सेमेस्टर में industrial training शामिल है। 12वीं PCM या ITI पास छात्र lateral entry (JEECUP Group K) से सीधे दूसरे साल में प्रवेश लेते हैं, इसलिए उनके लिए यह 2 साल यानी 4 सेमेस्टर का होता है। दोनों रास्तों से एक ही डिप्लोमा मिलता है।",
    },
    {
      q: "पॉलिटेक्निक में admission के लिए क्या योग्यता चाहिए?",
      a: "पहले साल में प्रवेश (regular entry, Group A) के लिए 10वीं पास होना ज़रूरी है — कुल अंक कम से कम 35% — और कोई आयु सीमा नहीं है। 12वीं PCM, ITI या B.Sc पहला वर्ष पास छात्र JEECUP Group K (lateral entry) से सीधे दूसरे साल में प्रवेश ले सकते हैं।",
    },
    {
      q: "JEECUP 2027 का registration और exam कब है?",
      a: "JEECUP 2027 का registration 1 दिसंबर 2026 से 20 अप्रैल 2027 तक है और exam 7–15 मई 2027 को है। तारीख़ें और fees JEECUP की official वेबसाइट jeecup.admissions.nic.in पर हमेशा cross-check करें।",
    },
    {
      q: "पॉलिटेक्निक की फीस कितनी होती है?",
      a: "सरकारी पॉलिटेक्निक में फीस ₹12,000–22,000/साल और निजी (AFRC-approved) पॉलिटेक्निक में ₹25,000–60,000/साल होती है। बीआईपीई वाराणसी की tuition fee ₹30,150/साल है — 2026-27 सत्र की AFRC-अनुमोदित फीस। SC/ST छात्रों को UP सरकार की Post-Matric Scholarship से पूरी ट्यूशन फीस वापस मिलती है।",
    },
    {
      q: "पॉलिटेक्निक के बाद क्या कर सकते हैं?",
      a: "3 साल का डिप्लोमा पूरा करने के बाद चार मुख्य रास्ते खुलते हैं — campus placement से सीधी नौकरी, SSC JE / RRB JE / UPSSSC जैसी Junior Engineer सरकारी भर्तियाँ, AKTU की UPTAC counselling (CUET-UG या diploma marks) से B.Tech के दूसरे साल में lateral entry, और स्वरोज़गार।",
    },
  ],

  "polytechnic-salary-2026-hindi": [
    {
      q: "पॉलिटेक्निक के बाद शुरुआती सैलरी कितनी मिलती है?",
      a: "2026 के आँकड़ों के हिसाब से एक diploma engineer की शुरुआती in-hand सैलरी ₹12,000 से ₹44,000/महीना के बीच होती है। आप इस range में कहाँ पहुँचेंगे, यह पाँच चीज़ों पर निर्भर करता है — branch, track (सरकारी या private), employer tier, शहर और interview के दिन आप क्या demonstrate कर सकते हैं।",
    },
    {
      q: "सरकारी JE की सैलरी कितनी होती है?",
      a: "SSC JE, RRB JE और UPPCL JE में शुरुआत में ₹35,000-44,000 महीना (basic + DA + HRA) मिलता है, और 3-5 साल बाद ₹50,000-65,000 तक। साथ में pension मिलती है, और पूरे भारत में transfer-eligible होते हैं।",
    },
    {
      q: "Private company में diploma engineer को कितनी सैलरी मिलती है?",
      a: "Tier-1 private (Mahindra, Tata Steel, JCB, Asian Paints) में शुरुआत ₹18,000-25,000 से होती है और वहीं रहने पर 5 साल में ₹35,000-50,000 तक पहुँचती है। क्षेत्रीय manufacturing (Motherson, JBM, Talbros, RR Kabel) में शुरुआत ₹12,000-22,000 और 5 साल में ₹25,000-35,000 होती है।",
    },
    {
      q: "किस branch में शुरुआती सैलरी सबसे ज़्यादा है?",
      a: "Electrical में — BIPE के 2022-24 joining letters में शुरुआती in-hand ₹20,000-24,000 — क्योंकि सरकारी Electrical pipeline (UPPCL JE, RRB JE Electrical, SSC JE Electrical) सबसे चौड़ी है। Civil में private-side ceiling सबसे ऊँची है।",
    },
    {
      q: "10 साल बाद diploma engineer कितना कमाता है?",
      a: "10 साल पर range चौड़ी हो जाती है — BIPE के named alumni में लगभग ₹40,000 से ₹1,00,000+ महीना। आमतौर पर सरकारी JE track में 10 साल पर ₹70,000-95,000 और Tier-1 private में ₹60,000-1,00,000+ होता है।",
    },
    {
      q: "क्या बड़े शहर में सैलरी ज़्यादा मिलती है?",
      a: "हाँ — same diploma और same skills पर Delhi NCR में लगभग 1.5x और Mumbai या Pune में लगभग 2x salary मिलती है, Varanasi या Lucknow के मुक़ाबले। जैसे Varanasi में ₹20,000 वाली job Delhi NCR में ₹30,000-40,000 और Mumbai में ₹40,000-55,000 तक हो सकती है।",
    },
  ],

  // ── Hinglish ───────────────────────────────────────────────────────
  "diploma-ke-baad-btech-aktu-lateral-entry-2026": [
    {
      q: "Diploma ke baad B.Tech mein direct second year mein admission milta hai?",
      a: "Haan — AKTU lateral entry se diploma holders ko B.Tech mein direct second year (Semester 3) mein admission milta hai। Isliye B.Tech 4 ki jagah 3 saal mein (Semesters 3-8) complete hota hai।",
    },
    {
      q: "AKTU lateral entry ke liye koi alag exam hota hai?",
      a: "Nahi — session 2022-23 se AKTU ne apna entrance band karke JEE (Main), NATA aur CUET scores se admission shuru kiya, isliye ab koi alag lateral-entry exam nahi hota। B.Tech lateral entry ke seats UPTAC counselling se bharte hain, jiski dates har saal uptac.samarth.edu.in par aati hain।",
    },
    {
      q: "B.Tech lateral entry ke liye eligibility kya hai?",
      a: "3 saal ka engineering diploma (BTEUP chalega) aur kam se kam 45% marks (SC/ST ke liye 40%) — Agriculture Engineering, Pharmacy aur Architecture ko chhodkar kisi bhi branch mein। Seats college ke pichhle saal ke first-year intake ke maximum 10% tak hoti hain।",
    },
    {
      q: "CUET-UG ke bina lateral entry mil sakti hai?",
      a: "Haan, agar seats bachi hon — CUET na diya ho to bhi special counselling mein diploma marks par seat mil sakti hai। Lekin CUET-UG score walon ko main counselling mein pehle seat milti hai, isliye diploma ke saath CUET-UG ki taiyari bhi karo।",
    },
    {
      q: "B.Tech lateral entry mein fees kitni lagti hai?",
      a: "Government AKTU colleges (HBTU, MMMUT, IET) mein tuition ~₹70,000-1,20,000 per year hai, yaani 3 saal ka total ~₹2.5-4 lakh। Private top-tier AKTU colleges (JSS, KIET, ABES) mein ~₹1,50,000-2,50,000 per year (total ~₹5-8 lakh), aur hostel + mess ka ₹60,000-1,00,000/year alag। UP Post-Matric Scholarship lateral entry candidates par bhi lagu hoti hai।",
    },
    {
      q: "Diploma ke baad B.Tech karne se kamai kitni badhti hai?",
      a: "BIPE alumni ke numbers ke hisaab se same 10-year work-life mein diploma alone aur diploma + B.Tech ka cumulative income difference ~10-30% hai — significant, lekin 2x nahi। Sabse bada factor college hai: Tier-1 college se B.Tech = 25-30% income jump, Tier-3 college se sirf 0-10%।",
    },
  ],

  // ── English ────────────────────────────────────────────────────────
  "junior-engineer-eligibility-after-diploma": [
    {
      q: "Can a polytechnic diploma holder apply for Junior Engineer (JE) posts?",
      a: "Yes. A 3-year BTEUP (or equivalent state-board) diploma is the eligibility floor for SSC JE, RRB JE, UPPCL JE and UP PWD JE, as well as BHEL trainee schemes and several state-discom JE recruitments.",
    },
    {
      q: "What is the age limit for SSC JE, RRB JE and UPPCL JE?",
      a: "SSC JE is 18–32 years (varying by post, with SC/ST/OBC relaxations) and RRB JE is 18–33 years, with relaxations. UPPCL JE accepts candidates aged 21–40.",
    },
    {
      q: "Which diploma branches can apply for UPPCL JE?",
      a: "Most UPPCL JE posts need a diploma in Electrical or Electrical & Electronics Engineering; some posts require a Civil or Computer Science diploma. The JEs work in Uttar Pradesh Power Corporation Limited and its discoms on substation operation, distribution, transmission and maintenance.",
    },
    {
      q: "What is the SSC JE exam pattern?",
      a: "SSC JE has two computer-based papers. Paper 1 covers General Intelligence & Reasoning, General Awareness and branch-specific General Engineering; Paper 2 is fully technical in your chosen branch.",
    },
    {
      q: "Which departments recruit Junior Engineers through SSC JE?",
      a: "SSC JE recruits for CPWD, Military Engineer Services (MES), Border Roads Organisation (BRO), the Department of Posts, Central Water Commission, Farakka Barrage Project, the Department of Lighthouses and Lightships and Armed Forces HQ. Postings are All-India transferable, at central government Pay Matrix Level 6.",
    },
    {
      q: "When should diploma students start preparing for JE exams?",
      a: "Start the general-aptitude preparation during the diploma, not after. The technical paper draws directly from the BTEUP syllabus covered in semesters 1–6; the general paper — reasoning, GK, basic maths and current affairs — is the one most students leave too late.",
    },
  ],

  "polytechnic-salary-in-india-2026": [
    {
      q: "What is the starting salary after a polytechnic diploma?",
      a: "Between ₹12,000 and ₹44,000 per month in-hand, on 2026 figures. Where you land depends on five things: branch, track (government vs private), employer tier, geography and what you can demonstrate on day one of the interview.",
    },
    {
      q: "How much does a government Junior Engineer earn after a diploma?",
      a: "Government JE posts — SSC JE, RRB JE, UPPCL JE and UP PWD — pay ₹35,000-44,000 a month in-hand at entry, ₹50,000-65,000 by years 3-5 with one promotion, and typically ₹70,000-95,000 by year 10. They are pension-eligible and transfer-eligible across India.",
    },
    {
      q: "How much do private companies pay diploma engineers?",
      a: "Tier-1 private employers such as Mahindra, Tata Steel and JCB pay ₹18,000-25,000 in-hand at entry and ₹35,000-50,000 by year 5 if you stay. Regional manufacturers such as Motherson, JBM and Talbros start at ₹12,000-22,000 and reach ₹25,000-35,000 by year 5.",
    },
    {
      q: "Which diploma branch has the highest starting salary?",
      a: "Electrical — ₹20,000-24,000 median in-hand at entry in BIPE's 2022-24 joining letters — because its government pipeline (UPPCL JE, RRB JE Electrical, SSC JE Electrical) is the broadest of all the BTE UP branches. Civil leads on private-side ceiling, through site engineering on large infrastructure projects.",
    },
    {
      q: "How much does a diploma engineer earn after 10 years?",
      a: "The range is wide — roughly ₹40,000 to ₹1,00,000+ a month among the named BIPE alumni in this guide. Typical year-10 figures are ₹70,000-95,000 on the government JE track and ₹60,000-1,00,000+ at Tier-1 private employers.",
    },
    {
      q: "Do diploma engineers earn more in big cities?",
      a: "Yes. The same diploma and skills earn about 1.5x in Delhi NCR and about 2x in Mumbai or Pune compared with Varanasi or Lucknow, though cost of living offsets roughly 30-50% of that premium.",
    },
  ],

  "diploma-to-btech-lateral-entry-up-aktu": [
    {
      q: "Can I join B.Tech directly after a polytechnic diploma in UP?",
      a: "Yes. A 3-year BTEUP diploma admits you to the second year of a B.Tech at any AKTU-affiliated engineering college through AKTU's UPTAC counselling, and you complete the B.Tech in 3 years instead of 4.",
    },
    {
      q: "Is there a separate entrance exam for AKTU B.Tech lateral entry?",
      a: "No. From session 2022-23 AKTU replaced its own entrance test with JEE (Main), NATA and CUET scores, so lateral-entry seats are filled through UPTAC counselling — on a CUET-UG score, or on diploma marks in the special counselling round.",
    },
    {
      q: "What is the eligibility for AKTU B.Tech lateral entry?",
      a: "A 3-year engineering diploma recognised by a state board (BTEUP qualifies) or AICTE, with at least 45% aggregate marks (40% for SC/ST). Any branch of engineering and technology qualifies except Agriculture Engineering, Pharmacy and Architecture.",
    },
    {
      q: "How many lateral-entry seats does each AKTU college have?",
      a: "Lateral-entry seats are capped at 10% of each college's previous-year first-year intake, under the UPTAC 2026-27 brochure. Diploma holders get them first; B.Sc graduates are considered only if seats remain.",
    },
    {
      q: "Can I get B.Tech lateral entry without a CUET-UG score?",
      a: "Yes, if seats remain after main counselling. Those seats are filled in special counselling in priority order — CUET-UG, then Diploma in Engineering, then B.Sc, then D.Voc — so a diploma holder without CUET-UG can still be admitted on diploma marks.",
    },
    {
      q: "How do I register for UPTAC counselling?",
      a: "Register on uptac.samarth.edu.in after your diploma result and before the last date, and upload your diploma marksheet and certificates; the registration fee was ₹1,000 in 2026-27. AKTU publishes the counselling schedule separately each year, so check there rather than relying on dates from coaching sites.",
    },
  ],

  "polytechnic-vs-iti": [
    {
      q: "Are polytechnic and ITI the same?",
      a: "No. Polytechnic is a 3-year, 6-semester engineering diploma awarded in UP by BTE UP, with entry through JEECUP, while ITI is a 1-2 year trade certificate (NTC) under NCVT / SCVT. Polytechnic leads to Junior Engineer-grade roles; ITI leads to Craftsman / Technician-grade roles.",
    },
    {
      q: "Which is better after Class 10 — polytechnic or ITI?",
      a: "It depends on what you optimise for. ITI gives the fastest possible salary in a specific trade; polytechnic gives a wider career ceiling — engineer roles, supervisory positions and the B.Tech option — at the cost of one extra year and about ₹50,000 more in tuition. It's a question of fit, not prestige.",
    },
    {
      q: "Which pays more — polytechnic or ITI?",
      a: "Polytechnic, at the start of a government career: Junior Engineer roles start at ₹35,000-44,000 plus DA and allowances, against ₹19,900-29,200 plus DA for ITI Craftsman / Technician roles. Over a 30-year salaried career the polytechnic graduate typically earns 1.5-2× more, though ITI graduates who start their own workshop or trade business often out-earn salaried polytechnic graduates within 5-10 years.",
    },
    {
      q: "Can I join polytechnic after ITI?",
      a: "Yes. With a 2-year ITI after Class 10, in a trade that matches the branch, you can join directly in Year 2 through JEECUP Group K (lateral entry). After a 1-year ITI, you apply through Group A and start from Year 1.",
    },
    {
      q: "Can I do B.Tech after polytechnic or ITI?",
      a: "After polytechnic, yes — the diploma opens AKTU lateral entry into B.Tech Year 2 through UPTAC counselling. ITI has no direct route to B.Tech; you would need the diploma first.",
    },
    {
      q: "What are polytechnic and ITI fees in UP?",
      a: "Government polytechnics charge about ₹12,000-22,000 a year and private AFRC-approved ones ₹25,000-60,000 (BIPE is ₹30,150 in 2026-27). ITI costs less — about ₹3,000-10,000 a year in government institutes and ₹15,000-40,000 in private ones.",
    },
  ],
};

/**
 * Posts whose body already carries a visible FAQ block. They get FAQPage
 * JSON-LD built from that block (see faqsFromBody) and no second list.
 */
export const BODY_FAQ_SLUGS: readonly string[] = [
  "iti-aur-polytechnic-me-antar",
  "polytechnic-karne-ke-fayde",
  "jeecup-kya-hai",
  "polytechnic-ki-fees",
  "polytechnic-syllabus-2026",
  "government-jobs-after-polytechnic-diploma-2026",
  "polytechnic-me-kaun-si-branch-best-hai-2026",
  "10th-ke-baad-kya-kare-polytechnic-2026",
  "diploma-kya-hota-hai",
  "polytechnic-me-admission-kaise-le",
  "government-polytechnic-me-admission-kaise-le",
];

const FAQ_HEADING = /frequently asked questions|अक्सर पूछे जाने वाले/i;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  hellip: "…",
  rarr: "→",
};

/**
 * The text a reader sees for an HTML snippet from lib/blogPosts.ts (which the
 * page renders through dangerouslySetInnerHTML): tags dropped, entities
 * decoded, whitespace collapsed.
 */
export function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>|<\/(p|li)>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
      if (entity[0] === "#") {
        const code =
          entity[1] === "x" || entity[1] === "X"
            ? parseInt(entity.slice(2), 16)
            : parseInt(entity.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Question/answer pairs from a post's own FAQ block: the h2 matching
 * FAQ_HEADING, then consecutive h3 (question) + p (answer) pairs. Stops at
 * the first section that breaks the pattern, so a closing note or CTA after
 * the last answer is never swallowed into it. Returns [] when there is no
 * such block.
 */
export function faqsFromBody(sections: readonly BlogSection[]): BlogFaq[] {
  const start = sections.findIndex((s) => s.type === "h2" && FAQ_HEADING.test(s.text));
  if (start === -1) return [];
  const out: BlogFaq[] = [];
  for (let i = start + 1; i + 1 < sections.length; i += 2) {
    const q = sections[i];
    const a = sections[i + 1];
    if (q.type !== "h3" || a.type !== "p") break;
    // The page renders h3 text as plain text, so it is used as-is.
    out.push({ q: q.text, a: htmlToText(a.html) });
  }
  return out;
}

/**
 * The FAQ for a post, or null if it has none. `inBody` means the questions
 * are already visible in the post body — render only the JSON-LD.
 */
export function getPostFaq(post: {
  slug: string;
  sections: readonly BlogSection[];
}): { items: BlogFaq[]; inBody: boolean } | null {
  const written = BLOG_FAQS[post.slug];
  if (written?.length) return { items: written, inBody: false };
  if (BODY_FAQ_SLUGS.includes(post.slug)) {
    const items = faqsFromBody(post.sections);
    if (items.length) return { items, inBody: true };
  }
  return null;
}
