/**
 * Schema.org Person JSON-LD generator for BIPE faculty.
 *
 * Why this lives in a shared lib:
 *
 *   The same Person node is emitted from two pages — /faculty (where
 *   every academic faculty member appears in an ItemList) and /principal
 *   (where the Principal appears as a single ProfilePage anchor). Lifting
 *   the shape into one file means the alumniOf parsing rules and the
 *   worksFor reference stay consistent across both surfaces.
 *
 * What the schema does:
 *
 *   - Builds Knowledge-Graph connectivity. Google links Person → worksFor
 *     → CollegeOrUniversity (BIPE) → LocalBusiness (the layout.tsx node).
 *     Strong graph signals help rank "BIPE Varanasi" head queries and
 *     reduce conflation with BITE.
 *
 *   - Earns rich-result eligibility on the /principal ProfilePage —
 *     Google can surface name + job title + photo + alumniOf details in
 *     a richer card than a plain title/snippet pair.
 *
 *   - Validates faculty as real, named teachers — Google trusts named
 *     people with institutional affiliations more than the generic
 *     "40+ faculty" claim that fly-by-night institutions tend to make.
 *
 * The node shape itself lives in ./faculty-schema-core.ts (site URL as a
 * parameter, no ./routes import) so the /faculty page can build the same
 * JSON-LD inside a client component without bundling lib/routes.ts.
 */
import type { Faculty } from "./faculty";
import { SITE_URL } from "./routes";
import { personSchemaAt } from "./faculty-schema-core";

/** Build the Schema.org Person node for one faculty member. */
export function personSchema(f: Faculty): Record<string, unknown> {
  return personSchemaAt(f, SITE_URL);
}
