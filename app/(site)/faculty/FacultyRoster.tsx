"use client";

import Image from "next/image";
import { Avatar } from "@/components/ui/Avatar";
import { FACULTY, OFFICE_STAFF, type Faculty } from "@/lib/faculty";

/**
 * Faculty portrait cards and office-staff tiles for /faculty.
 *
 * Why this is a client component that takes ids: a server component's
 * output is sent twice in the HTML — once as markup and once in the inline
 * React payload used for hydration. For 40 cards and 22 tiles that second
 * copy was ~150 KB. Rendering them here, from the same lib/faculty.ts data
 * the server already uses, means the page only passes a list of ids across
 * the boundary; the markup itself is still server-rendered into the HTML,
 * so every name, designation and qualification remains in the page source.
 *
 * Card styling lives in faculty.css (.fx-*).
 */

const BY_ID = new Map<string, Faculty>(
  [...FACULTY, ...OFFICE_STAFF].map((f) => [f.id, f]),
);

type CardVariant = {
  /** Dark (heads-of-department) palette. */
  dark?: boolean;
  /** CSS aspect-ratio of the photo area. */
  aspect?: string;
  /** Rendered card width hint in px — drives image `sizes` and avatar size. */
  size?: number;
};

/** Portrait cards for the given faculty ids, in order. */
export function FacultyCards({ ids, ...variant }: { ids: string[] } & CardVariant) {
  return (
    <>
      {ids.map((id) => {
        const f = BY_ID.get(id);
        return f ? <PortraitCard key={f.id} f={f} {...variant} /> : null;
      })}
    </>
  );
}

/** One tile per office-staff member (all of OFFICE_STAFF, in roster order). */
export function OfficeStaffTiles() {
  return (
    <>
      {OFFICE_STAFF.map((f) => (
        <div key={f.id} className="fx-staff">
          <Avatar name={f.name} photo={f.photo} size={48} />
          <div className="fx-staff-text">
            <div className="fx-staff-name">{f.name}</div>
            <div className="fx-staff-role">{f.designation}</div>
          </div>
        </div>
      ))}
    </>
  );
}

// =====================================================================
// Portrait card — photo on top (4:5), info below
// =====================================================================
function PortraitCard({
  f,
  dark = false,
  aspect = "4 / 5",
  size = 320,
}: { f: Faculty } & CardVariant) {
  return (
    <article className={dark ? "fx-tile fx-tile-dark" : "fx-tile"}>
      {/* Photo / avatar area — top */}
      <div className="fx-photo" style={{ aspectRatio: aspect }}>
        {f.photo ? (
          <Image
            src={f.photo}
            alt={f.name}
            fill
            sizes={`(max-width: 768px) 100vw, ${size}px`}
            style={{ objectFit: "cover", objectPosition: "center top" }}
          />
        ) : (
          <div className="fx-av-wrap">
            <Avatar name={f.name} size={size * 0.55} shape="circle" />
          </div>
        )}

        {/* Gradient bar at the bottom of the photo for legibility */}
        <div aria-hidden="true" className="fx-fade" />

        {/* Department / role chip — bottom-left of photo */}
        {(f.isHOD || f.isLeadership) && (
          <span className={f.isLeadership ? "fx-role-chip fx-role-chip-lead" : "fx-role-chip"}>
            {f.isLeadership ? "Leadership" : "HOD"}
          </span>
        )}

        {/* Papers chip — bottom-right of photo */}
        {f.publications && f.publications > 0 && (
          <span className="fx-papers">
            {f.publications} paper{f.publications === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Info area — below photo */}
      <div className="fx-info">
        <div>
          <div className="fx-name">{f.name}</div>
          <div className="fx-role">{f.designation}</div>
        </div>

        {f.qualifications.length > 0 && (
          <ul className="fx-quals">
            {f.qualifications.slice(0, 2).map((q, i) => (
              // gridTemplateColumns stays inline: globals.css's ≤860px
              // safety net matches on it (see faculty.css).
              <li key={i} className="fx-qual" style={{ gridTemplateColumns: "auto 1fr" }}>
                <span aria-hidden="true" className="fx-dot" />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        )}

        {f.highlight && <div className="fx-hl">{f.highlight}</div>}

        <div className="fx-foot">
          <span className="fx-exp">
            <span aria-hidden="true" className="fx-exp-dot" />
            {f.experience || "—"}
          </span>
          <span className="fx-org">BIPE</span>
        </div>
      </div>
    </article>
  );
}
