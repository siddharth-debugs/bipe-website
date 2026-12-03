/**
 * Small helpers for the Hindi pages (app/(hi)/hi/*).
 *
 * The Hindi pages never restate a fact that has a source: dates come from
 * lib/admissionSeason.ts, branches, seats, fee and contact details from
 * lib/data.ts. These helpers only change how a sourced value is written,
 * so a date rolled in admissionSeason.ts rolls on the Hindi pages too.
 */

const MONTHS: Record<string, string> = {
  January: "जनवरी",
  February: "फ़रवरी",
  March: "मार्च",
  April: "अप्रैल",
  May: "मई",
  June: "जून",
  July: "जुलाई",
  August: "अगस्त",
  September: "सितंबर",
  October: "अक्टूबर",
  November: "नवंबर",
  December: "दिसंबर",
};

/** "20 April 2027" → "20 अप्रैल 2027"; "7–15 May 2027" → "7–15 मई 2027". */
export function toHindiDate(en: string): string {
  const out = en.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m) => MONTHS[m]);
  if (/[A-Za-z]/.test(out.replace(/\b(SC|ST)\b/g, ""))) {
    throw new Error(`toHindiDate: "${en}" has words it cannot translate — add them or write the Hindi by hand`);
  }
  return out;
}

/** "₹300 (SC/ST ₹200)" → "₹300 (SC/ST के लिए ₹200)". */
export function toHindiFee(en: string): string {
  return en.replace(/\(SC\/ST (₹[\d,]+)\)/, "(SC/ST के लिए $1)");
}

/**
 * BIPE's address in Hindi. Mirrors `_address` in lib/data.ts
 * ("Gajokhar, Phoolpur, Varanasi, Uttar Pradesh 221206"); lib/hindi.test.ts
 * fails if the PIN code there changes and this does not.
 */
export const ADDRESS_HI = "गजोखर, फूलपुर, वाराणसी, उत्तर प्रदेश 221206";
export const ADDRESS_HI_SHORT = "गजोखर, फूलपुर, वाराणसी 221206";

/**
 * Office hours in Hindi. Mirrors OFFICE_HOURS in lib/content.ts
 * ("Mon–Sat · 9:00 AM – 5:00 PM"); checked by lib/hindi.test.ts.
 */
export const OFFICE_HOURS_HI = "सोमवार से शनिवार, सुबह 9 से शाम 5 बजे";

/** "कंप्यूटर साइंस एंड इंजीनियरिंग" → "कंप्यूटर साइंस"; "मैकेनिकल इंजीनियरिंग (प्रोडक्शन)" → "मैकेनिकल (प्रोडक्शन)". */
export function branchShortHi(hiName: string): string {
  return hiName.replace(/ (एंड )?इंजीनियरिंग/, "").trim();
}

/** ["क", "ख", "ग"] → "क, ख और ग". */
export function joinHi(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} और ${items[items.length - 1]}`;
}
