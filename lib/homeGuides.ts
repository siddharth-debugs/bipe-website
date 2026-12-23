/**
 * Links shown in the homepage "Guides for applicants" section
 * (components/home/AdmissionGuides.tsx).
 *
 * Why this list exists: the 23 Dec 2026 audit found that none of these
 * pages was linked from the homepage, and Google had not picked up most
 * of them. A homepage link helps applicants and search engines find them.
 * Keep it short, and only list pages written for someone deciding whether
 * and how to apply. lib/homeGuides.test.ts checks every path is live.
 */
import { ENTRANCE_EXAM } from "./admissionSeason";

export type HomeGuide = { path: string; label: string; hint: string };
export type HomeGuideGroup = { title: string; lang?: "hi"; guides: HomeGuide[] };

export const HOME_GUIDES: HomeGuideGroup[] = [
  {
    title: "Choosing a college",
    guides: [
      { path: "/polytechnic-colleges-in-varanasi", label: "Polytechnic colleges in Varanasi", hint: "The full list, side by side" },
      { path: "/up-polytechnic", label: "UP Polytechnic admission", hint: "Courses, colleges and how it works" },
      { path: "/government-polytechnic-in-eastern-up", label: "Government polytechnics in Eastern\u00a0UP", hint: "The complete list" },
      { path: "/polytechnic-in-eastern-up", label: "Coming from Eastern UP", hint: "How far BIPE is from your district" },
    ],
  },
  {
    title: ENTRANCE_EXAM,
    guides: [
      { path: "/jeecup-eligibility-criteria", label: "Who can apply", hint: "After 10th, 12th or ITI" },
      { path: "/jeecup-registration", label: "Filling the form", hint: "Step by step, from form to fee" },
      { path: "/jeecup-rank-predictor", label: "What your rank opens", hint: "With BIPE's real closing ranks" },
      { path: "/jeecup-seat-allotment", label: "Seat allotment", hint: "Freeze, float or withdraw" },
    ],
  },
  {
    title: "हिंदी में पढ़ें",
    lang: "hi",
    guides: [
      { path: "/blog/polytechnic-me-admission-kaise-le", label: "पॉलिटेक्निक में एडमिशन कैसे लें", hint: "पूरी प्रक्रिया, कदम-दर-कदम" },
      { path: "/blog/jeecup-kya-hai", label: "JEECUP क्या है", hint: "फ़ॉर्म, फ़ीस, परीक्षा और काउंसलिंग" },
      { path: "/blog/polytechnic-ki-fees", label: "पॉलिटेक्निक की फ़ीस कितनी है", hint: "सरकारी और प्राइवेट, दोनों" },
      { path: "/blog/diploma-kya-hota-hai", label: "डिप्लोमा क्या होता है", hint: "प्रकार, अवधि, फ़ीस और नौकरी" },
    ],
  },
];
