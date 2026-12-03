/**
 * Hindi wording for the enquiry forms on pages served in Hindi (Dec 2026):
 * the scroll pop-up, the WhatsApp panel and /hi/apply.
 *
 * DISPLAY ONLY. The values a form submits — branch, category and source
 * labels — stay the English strings in lib/formOptions.ts and
 * lib/validation.ts, because /api/submit validates them against those lists
 * and the CRM and the admin Inbox file leads by them. A Hindi form shows
 * the Hindi label and sends the English value.
 *
 * Client-safe and zod-free (the WhatsApp panel mounts on every page).
 * lib/formsHi.test.ts fails the build if an option or a validation message
 * gains an English version without a Hindi one here.
 */

/** Branch dropdown labels, keyed by the value the form submits. */
export const BRANCH_LABEL_HI: Record<string, string> = {
  "Civil Engineering": "सिविल इंजीनियरिंग",
  "Electrical Engineering": "इलेक्ट्रिकल इंजीनियरिंग",
  "Mechanical Engineering (Production)": "मैकेनिकल इंजीनियरिंग (प्रोडक्शन)",
  "Computer Science & Engineering": "कंप्यूटर साइंस एंड इंजीनियरिंग",
  "Not sure yet — guide me": "अभी तय नहीं — मार्गदर्शन चाहिए",
};

/** Category dropdown labels, keyed by the value the form submits. */
export const CATEGORY_LABEL_HI: Record<string, string> = {
  General: "सामान्य (General)",
  OBC: "OBC",
  SC: "SC",
  ST: "ST",
  EWS: "EWS",
  Minority: "अल्पसंख्यक",
};

/**
 * Field-validation messages, keyed by the English text the shared zod
 * schemas (lib/validation.ts) and the WhatsApp form produce.
 */
export const FIELD_MESSAGE_HI: Record<string, string> = {
  // Shared schemas (lib/validation.ts)
  "Name must be at least 2 characters": "नाम कम से कम 2 अक्षर का होना चाहिए।",
  "Name must be under 100 characters": "नाम 100 अक्षरों से कम होना चाहिए।",
  "Use letters, spaces, dots, hyphens or apostrophes": "नाम में केवल अक्षर, स्पेस, बिंदु (.), हाइफ़न (-) या ऐपोस्ट्रॉफ़ी (') लिखें।",
  "Enter a 10-digit mobile number starting with 6-9": "6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें।",
  "Enter a valid email address": "सही ईमेल पता लिखें।",
  "Pick a branch you're interested in": "अपनी पसंद की ब्रांच चुनें।",
  "You must agree to be contacted before we can submit": "भेजने से पहले संपर्क की अनुमति देना ज़रूरी है।",
  "Name too long": "नाम बहुत लंबा है।",
  "Enter marks as a number 0–100": "अंक 0 से 100 के बीच संख्या में लिखें।",
  "Message must be under 1500 characters": "संदेश 1500 अक्षरों से कम होना चाहिए।",
  "Notes must be under 1000 characters": "नोट 1000 अक्षरों से कम होना चाहिए।",
  "Notes must be under 1500 characters": "नोट 1500 अक्षरों से कम होना चाहिए।",
  "Note must be under 500 characters": "नोट 500 अक्षरों से कम होना चाहिए।",
  "Pick a visit date or change visit preference": "विज़िट की तारीख चुनें या विज़िट का विकल्प बदलें।",
  "Pick a preferred date for your visit": "विज़िट के लिए अपनी पसंद की तारीख चुनें।",
  "Pick a preferred slot": "अपनी पसंद का समय चुनें।",
  "Tell us who's coming": "बताइए कौन-कौन आ रहे हैं।",
  "Tell us why you'd like to connect": "बताइए आप क्यों जुड़ना चाहते हैं।",
  "Add a one-line note so we can verify your request": "अपने अनुरोध की पुष्टि के लिए एक पंक्ति का नोट जोड़ें।",
  // components/forms/WhatsAppForm.tsx
  "Please enter your name.": "कृपया अपना नाम लिखें।",
  "Please enter a valid 10-digit Indian mobile number.": "कृपया 10 अंकों का सही मोबाइल नंबर लिखें।",
  "Please select your course interest to continue.": "आगे बढ़ने के लिए कोर्स चुनें।",
};

/** When the server refuses or the network fails, in Hindi. */
export const SUBMIT_FAILED_HI = `आपकी पूछताछ अभी सेव नहीं हो सकी। कृपया दोबारा कोशिश करें, या WhatsApp करें।`;
export const NETWORK_ERROR_HI = "नेटवर्क की समस्या। कृपया दोबारा कोशिश करें, या सीधे WhatsApp या कॉल करें।";

/**
 * A validation or server message in Hindi. Unknown messages (a server
 * error worded on the fly) fall back to a general "please check" line
 * rather than showing English on a Hindi form.
 */
export function toHindiMessage(en: string | undefined): string | undefined {
  if (!en) return en;
  return FIELD_MESSAGE_HI[en] ?? "कृपया यह जानकारी दोबारा जाँचें।";
}
