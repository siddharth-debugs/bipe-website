/**
 * Schema.org Person node builder for BIPE faculty — the dependency-free core
 * behind personSchema() in ./faculty-schema.ts.
 *
 * The site URL is a parameter instead of an import from ./routes so that a
 * client component can build the same JSON-LD without pulling lib/routes.ts
 * (the whole route/metadata table) into its JavaScript bundle. Server code
 * should keep calling personSchema(f) from ./faculty-schema, which passes
 * SITE_URL from ./routes — the single source of the site URL.
 */
import type { Faculty } from "./faculty";

/**
 * The BIPE Organization node referenced by every faculty member's
 * `worksFor`. Kept terse — Google de-duplicates Organization references
 * by URL, so the full LocalBusiness node in layout.tsx remains canonical.
 */
function bipeOrgRef(siteUrl: string) {
  return {
    "@type": "CollegeOrUniversity",
    name: "Banaras Institute of Polytechnic & Engineering",
    url: siteUrl,
  } as const;
}

/**
 * Parse the institution name out of a qualification string.
 *
 * Format conventions seen in lib/faculty.ts:
 *
 *   "M.Tech (Nano Science & Technology), Jadavpur University, Kolkata"
 *      → splits to: ["M.Tech (Nano Science & Technology)",
 *                    " Jadavpur University", " Kolkata"]
 *      → institution = "Jadavpur University"
 *
 *   "B.Tech (Mechanical Engineering), SMS IT Lucknow (AKTU UP)"
 *      → institution = "SMS IT Lucknow (AKTU UP)"
 *
 *   "M.Tech (Mechanical Engineering)"
 *      → no second part — return null (don't emit a partial alumniOf)
 *
 * The parser also strips trailing year suffixes like ", 2013" and the
 * " — pursuing" marker that we use for in-progress degrees.
 */
function parseInstitution(qual: string): string | null {
  // Split on the FIRST comma after the closing paren of "(field)".
  // Simple split-by-comma approach: first comma in the string is always
  // the degree/field boundary, second-onwards are institution + city/etc.
  const parts = qual.split(",").map((p) => p.trim());
  if (parts.length < 2) return null;

  const candidate = parts[1];
  if (!candidate) return null;

  // Strip the "— pursuing" marker — alumniOf shouldn't claim a degree
  // that's still in progress, but for graph purposes the affiliation is
  // still legitimate.
  return candidate.replace(/\s*[—-]\s*pursuing\s*$/i, "").trim() || null;
}

/**
 * Build the Schema.org Person node for one faculty member.
 *
 * Fields populated when the underlying Faculty record has them — we
 * omit empty/optional fields rather than emit empty strings, since
 * Google's parser treats `""` as a real value (and a broken link).
 */
export function personSchemaAt(f: Faculty, siteUrl: string): Record<string, unknown> {
  const node: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${siteUrl}/faculty#${f.id}`,
    name: f.name,
    jobTitle: f.designation,
    worksFor: bipeOrgRef(siteUrl),
  };

  if (f.photo) {
    // Absolute URLs only — Google's structured-data parser silently
    // drops relative image paths from the rich-result candidate.
    node.image = `${siteUrl}${f.photo}`;
  }

  if (f.highlight) {
    node.description = f.highlight;
  }

  // alumniOf — collect every parseable institution from qualifications.
  const alumni = f.qualifications
    .map(parseInstitution)
    .filter((name): name is string => Boolean(name))
    // De-duplicate when a faculty lists multiple degrees from the same
    // institution (e.g. integrated M.Tech).
    .filter((name, i, arr) => arr.indexOf(name) === i)
    .map((name) => ({
      "@type": "EducationalOrganization",
      name,
    }));

  if (alumni.length > 0) {
    node.alumniOf = alumni;
  }

  // hasCredential — list each degree as a credential. This is more
  // semantically correct than dumping the raw qualification strings
  // into alumniOf, and Google indexes it for the ProfilePage rich
  // result on /principal.
  const credentials = f.qualifications.map((q) => ({
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "degree",
    name: q,
  }));
  if (credentials.length > 0) {
    node.hasCredential = credentials;
  }

  return node;
}
