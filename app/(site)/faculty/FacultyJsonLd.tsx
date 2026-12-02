"use client";

import { FACULTY, type Faculty } from "@/lib/faculty";
import { personSchemaAt } from "@/lib/faculty-schema-core";

/**
 * Schema.org CollectionPage with an ItemList of every academic faculty
 * member as a Person node. Office staff are excluded — they're support
 * roles, not teachers, and Google penalises Person schemas that don't
 * have a real jobTitle + employer relationship.
 *
 * The ItemList is ordered: Principal first, then Leadership officers,
 * then HODs, then everyone else by department. Mirrors the visual order
 * of the page so the structured-data list and the rendered cards stay
 * in lockstep.
 *
 * Rendered from a client component on purpose: the <script> is still in
 * the server-rendered HTML, but from a server component its ~27 KB of JSON
 * was also sent a second time inside the inline React payload. It is built
 * from the same lib/faculty.ts data and Person-node builder as personSchema()
 * (lib/faculty-schema-core.ts), so the JSON is byte-for-byte what the server
 * used to emit. `siteUrl` comes from the server page (SITE_URL in
 * lib/routes.ts) so lib/routes.ts stays out of the client bundle.
 */
const facultyOrdered: Faculty[] = [
  ...FACULTY.filter((f) => f.designation === "Principal"),
  ...FACULTY.filter((f) => f.isLeadership && f.designation !== "Principal"),
  ...FACULTY.filter((f) => f.isHOD),
  ...FACULTY.filter((f) => !f.isLeadership && !f.isHOD),
];

function facultyJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/faculty`,
    url: `${siteUrl}/faculty`,
    name: "Faculty · BIPE Varanasi",
    description:
      "Every academic faculty member at Banaras Institute of Polytechnic & Engineering, named with qualifications, experience and publication record.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: facultyOrdered.length,
      itemListElement: facultyOrdered.map((f, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: personSchemaAt(f, siteUrl),
      })),
    },
  };
}

export function FacultyJsonLd({ siteUrl }: { siteUrl: string }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(facultyJsonLd(siteUrl)) }}
    />
  );
}
