"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { EVENT_PHOTOS } from "@/lib/events-gallery";
import { Lightbox } from "@/components/events/Lightbox";
import "@/components/events/gallery.css";

type BranchFilter = "All" | "Electrical" | "Mechanical" | "General";
type YearFilter = number | "All";

const BRANCH_LABELS: Record<BranchFilter, string> = {
  All: "All",
  Electrical: "Electrical",
  Mechanical: "Mechanical",
  General: "General",
};

const BRANCH_ORDER: Exclude<BranchFilter, "All">[] = ["Electrical", "Mechanical", "General"];

/**
 * Tiles rendered per "page". The server-rendered HTML carries only the
 * first page: all 81 tiles (each an <img> with an 8-width srcset) were
 * ~130 KB of the /placements HTML. 12 keeps the masonry columns even at
 * 4, 3, 2 and 1 columns. Photos are not search-critical — the placement
 * figures and recruiter names elsewhere on the page are.
 */
const PAGE_SIZE = 12;

/**
 * Pinterest-style masonry gallery of placement-drive photos.
 *
 * Reuses the EVENT_PHOTOS dataset, pre-filtered to category === "Placement".
 * Filter chips: Branch (Electrical / Mechanical / General) + Year.
 * First PAGE_SIZE tiles of the current filter, then a "Show more" button
 * reveals the next batch (same control as the campus labs gallery).
 * Click a tile -> the events Lightbox component (custom, keyboard-navigable),
 * over the whole filtered set.
 */
export function PlacementsGallery() {
  // Pre-filter once.
  const PLACEMENT_PHOTOS = useMemo(
    () => EVENT_PHOTOS.filter((p) => p.category === "Placement"),
    [],
  );
  const PLACEMENT_YEARS = useMemo(() => {
    const ys = new Set<number>();
    for (const p of PLACEMENT_PHOTOS) if (p.year != null) ys.add(p.year);
    return Array.from(ys).sort((a, b) => b - a);
  }, [PLACEMENT_PHOTOS]);

  // Every company in the gallery, named in plain text under it. Since the
  // gallery shows PAGE_SIZE tiles until "Show more" (Dec 2026, page weight),
  // captions past the first batch are no longer in the server HTML; this
  // line keeps every recruiter name readable by visitors and search engines
  // (owner ruling 3 Sep 2026: recruiter names stay on the site).
  const COMPANIES = useMemo(
    () =>
      Array.from(new Set(PLACEMENT_PHOTOS.map((p) => p.title.trim()).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [PLACEMENT_PHOTOS],
  );

  const [branch, setBranch] = useState<BranchFilter>("All");
  const [year, setYear] = useState<YearFilter>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState<number>(PAGE_SIZE);

  const filtered = useMemo(() => {
    return PLACEMENT_PHOTOS.filter((p) => {
      if (branch !== "All") {
        const b = p.branch ?? "General";
        const norm: BranchFilter = b === "Electrical" || b === "Mechanical" ? b : "General";
        if (norm !== branch) return false;
      }
      if (year !== "All" && p.year !== year) return false;
      return true;
    });
  }, [PLACEMENT_PHOTOS, branch, year]);

  // A new filter starts from its first batch again (render-time reset).
  const filterKey = `${branch}|${year}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setVisible(PAGE_SIZE);
  }
  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  // Reset lightbox if its target falls outside the filtered set
  // Self-clearing correction, so it belongs in render rather than an
  // effect: dropping the index makes the condition false, and React
  // re-runs the render immediately instead of painting a lightbox that
  // points past the end of the filtered list for one frame.
  if (lightboxIndex !== null && lightboxIndex >= filtered.length) {
    setLightboxIndex(null);
  }

  const branchCounts = useMemo(() => {
    const c: Record<string, number> = { All: PLACEMENT_PHOTOS.length };
    for (const k of BRANCH_ORDER) c[k] = 0;
    for (const p of PLACEMENT_PHOTOS) {
      const b = p.branch ?? "General";
      const norm = b === "Electrical" || b === "Mechanical" ? b : "General";
      c[norm] = (c[norm] ?? 0) + 1;
    }
    return c;
  }, [PLACEMENT_PHOTOS]);

  const yearCounts = useMemo(() => {
    const c: Record<string, number> = { All: PLACEMENT_PHOTOS.length };
    for (const y of PLACEMENT_YEARS) c[String(y)] = 0;
    for (const p of PLACEMENT_PHOTOS) {
      if (p.year != null) c[String(p.year)] = (c[String(p.year)] ?? 0) + 1;
    }
    return c;
  }, [PLACEMENT_PHOTOS, PLACEMENT_YEARS]);

  return (
    <>
      {/* Filter strips (styles: components/events/gallery.css) */}
      <div className="gal-filters">
        <FilterRow
          label="Branch"
          chips={[
            { value: "All" as const, label: "All", count: branchCounts.All },
            ...BRANCH_ORDER
              .filter((k) => (branchCounts[k] ?? 0) > 0)
              .map((k) => ({
                value: k as BranchFilter,
                label: BRANCH_LABELS[k],
                count: branchCounts[k] ?? 0,
              })),
          ]}
          active={branch}
          onChange={(v) => setBranch(v as BranchFilter)}
        />
        <FilterRow
          label="Year"
          chips={[
            { value: "All" as const, label: "All years", count: yearCounts.All },
            ...PLACEMENT_YEARS.map((y) => ({
              value: y,
              label: String(y),
              count: yearCounts[String(y)] ?? 0,
            })),
          ]}
          active={year}
          onChange={(v) => setYear(v as YearFilter)}
        />
      </div>

      {/* Status row */}
      <div className="gal-status">
        <span className="gal-status-text">
          Showing {filtered.length} {filtered.length === 1 ? "photo" : "photos"}
          {branch !== "All" && <> · {BRANCH_LABELS[branch]}</>}
          {year !== "All" && <> · {year}</>}
        </span>
        {(branch !== "All" || year !== "All") && (
          <button
            type="button"
            onClick={() => {
              setBranch("All");
              setYear("All");
            }}
            className="gal-reset"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Masonry */}
      <div className="bipe-masonry" style={{ marginTop: 22 }}>
        {shown.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setLightboxIndex(i)}
            className="bipe-masonry-tile"
            aria-label={`Open ${photo.title} (${i + 1} of ${filtered.length})`}
          >
            <Image
              src={photo.src}
              alt={photo.title}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 640px) 50vw, (max-width: 1080px) 33vw, 25vw"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                borderRadius: 14,
              }}
            />
            <div className="bipe-masonry-caption">
              <span className="bipe-masonry-caption-title">{photo.title}</span>
              {photo.year && (
                <span className="bipe-masonry-caption-meta">{photo.year}</span>
              )}
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div
            style={{
              padding: "60px 20px",
              textAlign: "center",
              color: "var(--ink-3)",
              fontSize: 14,
            }}
          >
            No placement photos match those filters.
          </div>
        )}
      </div>

      {/* Show more — only while the current filter still has hidden tiles. */}
      {remaining > 0 && (
        <div className="bipe-labs-more">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Show {Math.min(remaining, PAGE_SIZE)} more photos
            <span className="bipe-labs-more-count">+{remaining}</span>
          </button>
        </div>
      )}

      {COMPANIES.length > 0 && (
        <p style={{ marginTop: 18, color: "var(--ink-3)", fontSize: 13.5, lineHeight: 1.7, maxWidth: "95ch" }}>
          <strong style={{ color: "var(--ink-2)", fontWeight: 600 }}>Companies in these photos:</strong>{" "}
          {COMPANIES.join(" · ")}
        </p>
      )}

      <Lightbox
        photos={filtered}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChange={setLightboxIndex}
      />
    </>
  );
}

// ───────────────────────────────────────────────────────────────────
// FilterRow — same pattern as EventsGallery
// ───────────────────────────────────────────────────────────────────
function FilterRow<T extends string | number>({
  label,
  chips,
  active,
  onChange,
}: {
  label: string;
  chips: Array<{ value: T | "All"; label: string; count: number }>;
  active: T | "All";
  onChange: (next: T | "All") => void;
}) {
  return (
    <div className="gal-row">
      <span className="gal-row-label">
        {label}
      </span>
      <div className="gal-chips">
        {chips.map((c) => {
          const on = c.value === active;
          return (
            <button
              key={String(c.value)}
              type="button"
              onClick={() => onChange(c.value)}
              className={on ? "gal-chip gal-chip-on" : "gal-chip"}
            >
              <span>{c.label}</span>
              <span className="gal-chip-count">
                {c.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
