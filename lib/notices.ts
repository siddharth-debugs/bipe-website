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
  // Added 22 Dec 2026 by the notices watch. Sources verified that day: JEECUP
  // Help Center List 2027 (scanned PDF, read page by page), AICTE Yashasvi
  // notification + guidelines, AICTE 19 Jun / 2 Nov 2026 notices + NSP scheme
  // list. The UP Scholarship entry was replaced on 24 Dec; see its note.
  {
    id: "2026-12-01-jeecup-2027-help-centre-list",
    category: "admission",
    source: "JEECUP",
    issuedISO: "2026-12-01",
    publishedISO: "2026-12-22",
    expiresISO: "2027-09-30",
    title: "JEECUP 2027 help-centre list published: 2 centres in Varanasi",
    titleHi: "JEECUP 2027 की हेल्प सेंटर सूची जारी: वाराणसी में 2 केंद्र",
    body: [
      "On 1 December 2026 the Joint Entrance Examination Council (Polytechnic), Uttar Pradesh published its list of 157 help centres (reporting centres) for UPJEE (Polytechnic) 2027. They are government and aided polytechnics across Uttar Pradesh.",
      "Varanasi district has two: Government Girls Polytechnic, Varanasi (DLW–BHU Road, Sunderpur) and Government Polytechnic, Kuru Pindra (Pindra, Kodai).",
      "BIPE's admission office also helps candidates with the JEECUP form and counselling steps; BIPE's institute code is 4455.",
    ],
    bodyHi: [
      "1 दिसंबर 2026 को संयुक्त प्रवेश परीक्षा परिषद (पॉलिटेक्निक), उत्तर प्रदेश ने UPJEE (पॉलिटेक्निक) 2027 के लिए 157 हेल्प सेंटर (रिपोर्टिंग सेंटर) की सूची जारी की। ये पूरे उत्तर प्रदेश के राजकीय और अनुदानित पॉलिटेक्निक हैं।",
      "वाराणसी ज़िले में दो केंद्र हैं: राजकीय महिला पॉलिटेक्निक, वाराणसी (DLW–BHU रोड, सुंदरपुर) और राजकीय पॉलिटेक्निक, कुरु पिंडरा (पिंडरा, कोडई)।",
      "BIPE का प्रवेश कार्यालय भी JEECUP फ़ॉर्म और काउंसलिंग के चरणों में मदद करता है; BIPE का संस्थान कोड 4455 है।",
    ],
    officialUrl: "https://jeecup.admissions.nic.in/document/help-center-list-2027/",
    officialLabel: "Help Center List – 2027 (PDF)",
    officialLabelHi: "हेल्प सेंटर सूची 2027 (PDF)",
    guide: {
      path: "/jeecup-counselling",
      label: "JEECUP counselling, step by step",
      pathHi: "/hi/admission",
      labelHi: "प्रवेश की पूरी जानकारी",
    },
  },
  {
    id: "2026-10-23-aicte-yashasvi-scholarship-2026-27",
    category: "scholarship",
    source: "AICTE",
    issuedISO: "2026-10-23",
    publishedISO: "2026-12-22",
    expiresISO: "2027-02-28",
    title: "AICTE Yashasvi scholarship 2026-27: ₹30,000 a year for first-year Civil, Electrical and Mechanical students; institute verification closes 31 January 2027",
    titleHi: "AICTE Yashasvi छात्रवृत्ति 2026-27: प्रथम वर्ष के Civil, Electrical और Mechanical छात्रों को ₹30,000 प्रति वर्ष; संस्थान सत्यापन 31 जनवरी 2027 तक",
    body: [
      "AICTE's notification for the Yashasvi Scholarship Scheme 2026-27 (published 23 October 2026) opened the portal on 15 October 2026 for fresh students admitted in 2026-27 and for renewals. Diploma students get ₹30,000 a year for up to 3 years. Family income must be ₹8 lakh a year or less, with a valid income certificate.",
      "The scheme covers only the core branches AICTE lists: at BIPE that is Civil, Electrical and Mechanical (Production). Computer Science & Engineering is not on AICTE's list. Selection is on Class 10 marks; Uttar Pradesh has 438 diploma scholarships.",
      "Apply on yashasvi.aicte.gov.in. The institute must verify applications by 31 January 2027 and the portal closes on 28 February 2027, so apply well before 31 January 2027.",
    ],
    bodyHi: [
      "AICTE की Yashasvi छात्रवृत्ति योजना 2026-27 की अधिसूचना (23 अक्टूबर 2026 को प्रकाशित) के अनुसार पोर्टल 15 अक्टूबर 2026 से 2026-27 में प्रवेश लेने वाले नए छात्रों और नवीनीकरण के लिए खुला है। डिप्लोमा छात्रों को अधिकतम 3 वर्ष तक ₹30,000 प्रति वर्ष मिलते हैं। परिवार की वार्षिक आय ₹8 लाख या उससे कम होनी चाहिए, वैध आय प्रमाणपत्र के साथ।",
      "योजना सिर्फ़ AICTE की सूची वाली कोर शाखाओं के लिए है: BIPE में यानी Civil, Electrical और Mechanical (Production)। Computer Science & Engineering इस सूची में नहीं है। चयन कक्षा 10 के अंकों पर होता है; उत्तर प्रदेश के लिए 438 डिप्लोमा छात्रवृत्तियाँ हैं।",
      "आवेदन yashasvi.aicte.gov.in पर करें। संस्थान को 31 जनवरी 2027 तक आवेदनों का सत्यापन करना है और पोर्टल 28 फ़रवरी 2027 को बंद होगा, इसलिए 31 जनवरी 2027 से काफ़ी पहले आवेदन करें।",
    ],
    officialUrl: "https://www.aicte.gov.in/sites/default/files/Yashasvi%20Notification%202026-27.pdf",
    officialLabel: "AICTE Yashasvi notification 2026-27 (PDF)",
    officialLabelHi: "AICTE Yashasvi अधिसूचना 2026-27 (PDF)",
    guide: {
      path: "/scholarships",
      label: "Scholarships at BIPE",
      labelHi: "BIPE में छात्रवृत्तियाँ",
    },
  },
  {
    id: "2026-11-02-aicte-pragati-saksham-swanath-nsp-31-dec",
    category: "scholarship",
    source: "AICTE",
    issuedISO: "2026-11-02",
    publishedISO: "2026-12-22",
    expiresISO: "2026-12-31",
    title: "AICTE Pragati, Saksham and Swanath scholarships 2026-27: apply on the National Scholarship Portal by 31 December 2026",
    titleHi: "AICTE Pragati, Saksham और Swanath छात्रवृत्ति 2026-27: National Scholarship Portal पर 31 दिसंबर 2026 तक आवेदन करें",
    body: [
      "AICTE's notification of 19 June 2026 opened the 2026-27 round of the Pragati scholarship (girl students), the Saksham scholarship (specially-abled students) and the Swanath scholarship on the National Scholarship Portal, scholarships.gov.in, for fresh 2026-27 admissions and for renewals. AICTE's notice of 2 November 2026 extended the last date to 30 November 2026, and the portal now shows student applications open until 31 December 2026.",
      "Pragati and Saksham give ₹50,000 a year to diploma students in AICTE-approved institutions. The institute must verify applications on the portal by 15 January 2027.",
      "Apply only on scholarships.gov.in and then tell the BIPE office so the application can be verified in time.",
    ],
    bodyHi: [
      "AICTE की 19 जून 2026 की अधिसूचना से Pragati छात्रवृत्ति (छात्राओं के लिए), Saksham छात्रवृत्ति (दिव्यांग छात्रों के लिए) और Swanath छात्रवृत्ति का 2026-27 का दौर National Scholarship Portal, scholarships.gov.in पर 2026-27 के नए प्रवेश और नवीनीकरण के लिए खुला। AICTE के 2 नवंबर 2026 के नोटिस से अंतिम तिथि 30 नवंबर 2026 तक बढ़ी, और पोर्टल पर अब छात्रों का आवेदन 31 दिसंबर 2026 तक खुला दिख रहा है।",
      "Pragati और Saksham में AICTE से मान्यता प्राप्त संस्थानों के डिप्लोमा छात्रों को ₹50,000 प्रति वर्ष मिलते हैं। संस्थान को 15 जनवरी 2027 तक पोर्टल पर आवेदनों का सत्यापन करना है।",
      "आवेदन सिर्फ़ scholarships.gov.in पर करें और फिर BIPE कार्यालय को बताएँ ताकि समय पर सत्यापन हो सके।",
    ],
    officialUrl: "https://scholarships.gov.in/All-Scholarships",
    officialLabel: "Scheme dates on the National Scholarship Portal",
    officialLabelHi: "National Scholarship Portal पर योजना की तिथियाँ",
    guide: {
      path: "/scholarships",
      label: "Scholarships at BIPE",
      labelHi: "BIPE में छात्रवृत्तियाँ",
    },
  },
  // Replaced 24 Dec 2026. The first version (live 22 Dec) quoted the government
  // order of 20 Jul 2026, which the Social Welfare Department had already
  // amended six times. scholarship.up.gov.in still shows the July dates and does
  // not carry the amendments: look for them in AKTU's circular list
  // (erp.aktu.ac.in) before quoting any UP scholarship date. Source: letter
  // C-3019 of 10 Dec 2026, all 9 pages of AKTU's copy read (scanned).
  // Reworded 27 Dec 2026: renewal corrections closed on 26 Dec, and AKTU's list
  // carried no later timetable that morning. "Last date" stays right after 31 Dec.
  {
    id: "2026-12-10-up-post-matric-scholarship-2026-27-amended-timetable",
    category: "scholarship",
    source: "UP Scholarship",
    issuedISO: "2026-12-10",
    publishedISO: "2026-12-24",
    expiresISO: "2027-01-31",
    title: "UP post-matric scholarship 2026-27: last date to correct a defective fresh application is 31 December; payments start 31 December 2026",
    titleHi: "UP दशमोत्तर छात्रवृत्ति 2026-27: त्रुटिपूर्ण नए आवेदन में सुधार की अंतिम तिथि 31 दिसंबर; भुगतान 31 दिसंबर 2026 से",
    body: [
      "Check your application status on scholarship.up.gov.in. If your fresh application has been held back as doubtful or defective, contact the BIPE office at once: the last date for corrections is 31 December 2026. For renewal students it was 26 December 2026; if your renewal is still held back, tell the office. Payment after correction is due between 16 and 25 January 2027 for renewals and between 27 and 31 January 2027 for fresh applicants.",
      "Applications without errors are due for payment to Aadhaar-seeded bank accounts between 31 December 2026 and 2 January 2027 for renewals, and between 3 and 5 January 2027 for fresh applicants.",
      "These dates come from the Uttar Pradesh Social Welfare Department's sixth amended timetable for diploma students (classes above 12), letter C-3019 of 10 December 2026, circulated by AKTU. It replaces the dates in the government order of 20 July 2026. Fresh and renewal applications both closed on 13 November 2026.",
    ],
    bodyHi: [
      "अपने आवेदन की स्थिति scholarship.up.gov.in पर देखें। अगर आपका नया आवेदन संदेहास्पद या त्रुटिपूर्ण बताकर रोका गया है, तो तुरंत BIPE कार्यालय से संपर्क करें: सुधार की अंतिम तिथि 31 दिसंबर 2026 है। नवीनीकरण वाले छात्रों के लिए यह 26 दिसंबर 2026 थी; अगर आपका नवीनीकरण आवेदन अब भी रुका है, तो कार्यालय को बताएँ। सुधार के बाद भुगतान नवीनीकरण के लिए 16 से 25 जनवरी 2027 के बीच और नए आवेदकों के लिए 27 से 31 जनवरी 2027 के बीच होना है।",
      "जिन आवेदनों में कोई त्रुटि नहीं है, उनका भुगतान आधार से जुड़े बैंक खातों में नवीनीकरण के लिए 31 दिसंबर 2026 से 2 जनवरी 2027 के बीच और नए आवेदकों के लिए 3 से 5 जनवरी 2027 के बीच होना है।",
      "ये तिथियाँ डिप्लोमा छात्रों (कक्षा 12 से ऊपर) के लिए उत्तर प्रदेश समाज कल्याण विभाग की छठी संशोधित समय-सारिणी से हैं (पत्र C-3019, 10 दिसंबर 2026; AKTU द्वारा परिचालित)। इसने 20 जुलाई 2026 के शासनादेश की तिथियाँ बदल दी हैं। नए और नवीनीकरण, दोनों आवेदन 13 नवंबर 2026 को बंद हो चुके हैं।",
    ],
    officialUrl: "https://fms.aktu.ac.in/Resources/Attachments/Circular/211320qhribiu2.pdf",
    officialLabel: "Amended timetable, 10 December 2026 (PDF, Hindi)",
    officialLabelHi: "10 दिसंबर 2026 की संशोधित समय-सारिणी (PDF)",
    guide: {
      path: "/scholarships",
      label: "Scholarships at BIPE",
      labelHi: "BIPE में छात्रवृत्तियाँ",
    },
  },
  // Verified 25 Dec 2026 against NTA's public notice (4 pages, dated 24.12.2026).
  // NTA replaced the PDF at 19:55 on 25 Dec with the same text under a new file
  // name; the first link (Notice_20261224185152.pdf) now gives 404. NTA's list
  // carried no CUET (UG) 2027 notice that evening. The expiry date is BIPE's own:
  // the notice gives no last date.
  {
    id: "2026-12-24-nta-my-nta-profile",
    category: "circular",
    source: "NTA",
    issuedISO: "2026-12-24",
    publishedISO: "2026-12-25",
    expiresISO: "2027-03-31",
    title: "Planning B.Tech through CUET-UG? NTA now has one registration for all its exams: My NTA Profile (notice of 24 December 2026)",
    titleHi: "CUET-UG से B.Tech की तैयारी? NTA की सभी परीक्षाओं के लिए अब एक ही पंजीकरण: My NTA Profile (24 दिसंबर 2026 का नोटिस)",
    body: [
      "The National Testing Agency (NTA), which conducts CUET-UG, introduced \"My NTA Profile\" in its public notice of 24 December 2026. You create the profile once on exams.nta.gov.in and can then use it for various NTA exams, without entering the same personal and identity details each time.",
      "NTA advises candidates to register and complete the primary profile exactly as per their government-issued identity documents. The notice gives no last date.",
      "This is useful for final-year diploma students planning B.Tech lateral entry through UPTAC counselling, where CUET-UG scores are used. The CUET-UG 2027 application form had not been announced as of 25 December 2026, and creating a profile is not an application for the exam.",
    ],
    bodyHi: [
      "CUET-UG कराने वाली राष्ट्रीय परीक्षा एजेंसी (NTA) ने 24 दिसंबर 2026 के सार्वजनिक नोटिस में \"My NTA Profile\" शुरू किया है। exams.nta.gov.in पर प्रोफ़ाइल एक बार बनानी है। फिर वही प्रोफ़ाइल NTA की अलग-अलग परीक्षाओं में काम आएगी और हर बार वही व्यक्तिगत और पहचान की जानकारी नहीं भरनी होगी।",
      "NTA की सलाह है कि उम्मीदवार पंजीकरण करें और मुख्य प्रोफ़ाइल ठीक अपने सरकारी पहचान पत्र के अनुसार भरें। नोटिस में कोई अंतिम तिथि नहीं दी गई है।",
      "यह डिप्लोमा के अंतिम वर्ष के उन छात्रों के काम का है जो UPTAC काउंसलिंग से B.Tech लेटरल एंट्री लेना चाहते हैं, जहाँ CUET-UG के अंक काम आते हैं। 25 दिसंबर 2026 तक CUET-UG 2027 का आवेदन फ़ॉर्म घोषित नहीं हुआ था, और प्रोफ़ाइल बनाना परीक्षा का आवेदन नहीं है।",
    ],
    officialUrl: "https://nta.ac.in/Download/Notice/Notice_20261225195503.pdf",
    officialLabel: "NTA public notice, 24 December 2026 (PDF)",
    officialLabelHi: "NTA का सार्वजनिक नोटिस, 24 दिसंबर 2026 (PDF)",
    guide: {
      path: "/blog/diploma-to-btech-lateral-entry-up-aktu",
      label: "Diploma to B.Tech lateral entry in UP",
      pathHi: "/blog/diploma-ke-baad-btech-aktu-lateral-entry-2026",
      labelHi: "डिप्लोमा के बाद B.Tech लेटरल एंट्री",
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
