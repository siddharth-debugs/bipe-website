/**
 * Input rules for the header "Apply for JEECUP 2027" popup
 * (components/shell/JeecupApplyModal.tsx). Kept free of React so they can be
 * unit-tested; /api/submit applies the same name + phone rules again on the
 * server (lib/validation.ts), so these are the friendly first pass.
 */

// \p{M}: Devanagari vowel signs (the ा in यादव) are marks, not letters.
const NAME_RE = /^[\p{L}\p{M}\s.'-]+$/u;
const PHONE_RE = /^[6-9]\d{9}$/;

/** Keep digits only and drop a pasted +91 / 0 prefix, capped at 10. */
export function normaliseMobile(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
  else if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
  return d.slice(0, 10);
}

export type JeecupApplyErrors = { name?: string; phone?: string };

export function validateJeecupApply(
  name: string,
  phone: string,
  hi: boolean,
): JeecupApplyErrors {
  const errors: JeecupApplyErrors = {};
  const n = name.trim();
  if (n.length < 2) {
    errors.name = hi ? "कृपया छात्र का पूरा नाम लिखें।" : "Please enter the student's full name.";
  } else if (n.length > 100 || !NAME_RE.test(n)) {
    errors.name = hi
      ? "नाम में केवल अक्षर, स्पेस, बिंदु (.) या हाइफ़न (-) हो सकते हैं।"
      : "Use letters and spaces only (dots, hyphens and apostrophes are fine).";
  }
  if (!PHONE_RE.test(phone)) {
    errors.phone = hi
      ? "6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें।"
      : "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.";
  } else if (/^(\d)\1{9}$/.test(phone)) {
    errors.phone = hi ? "कृपया अपना असली मोबाइल नंबर लिखें।" : "Please enter your real mobile number.";
  }
  return errors;
}
