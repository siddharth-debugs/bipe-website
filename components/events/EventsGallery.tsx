"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  EVENT_PHOTOS,
  EVENT_YEARS,
  EVENT_CATEGORY_LABELS,
  EVENT_CATEGORY_ORDER,
  type EventCategory,
} from "@/lib/events-gallery";
import { Lightbox } from "./Lightbox";
import "./gallery.css";

type CategoryFilter = EventCategory | "All";
type YearFilter = number | "All";

/**
 * Tiles rendered per "page". The server-rendered HTML carries only the
 * first page: rendering all 463 tiles (each an <img> with an 8-width
 * srcset) made /events ~970 KB of HTML. 24 keeps the masonry columns even
 * at 4, 3, 2 and 1 columns. Gallery photos are not search-critical — the
 * event names and descriptions above are, and they stay in the HTML.
 */
const PAGE_SIZE = 24;

/**
 * Pinterest-style masonry gallery of college events.
 *
 * - Filter chips (category + year) above the grid
 * - CSS-columns masonry — preserves intrinsic aspect ratios; tiles flow
 *   into 2/3/4 columns depending on viewport width
 * - First PAGE_SIZE tiles of the current filter, then a "Show more"
 *   button reveals the next batch (same control as the campus labs
 *   gallery); changing a filter goes back to the first batch
 * - Click a tile → custom lightbox with prev/next + keyboard nav, over
 *   the WHOLE filtered set, not just the revealed tiles
 */
// Every album in the gallery, named in plain text under it: since the gallery
// shows PAGE_SIZE tiles until "Show more" (Dec 2026, page weight), captions
// past the first batch are no longer in the server HTML. This keeps the event
// names (Freshers Welcome, Engineer's Day, the placement drives ...) readable
// by visitors and search engines.
const ALBUMS = Array.from(new Set(EVENT_PHOTOS.map((p) => p.title.trim()).filter(Boolean))).sort((a, b) =>
  a.localeCompare(b),
);

export function EventsGallery() {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [year, setYear] = useState<YearFilter>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState<number>(PAGE_SIZE);

  const filtered = useMemo(() => {
    return EVENT_PHOTOS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (year !== "All" && p.year !== year) return false;
      return true;
    });
  }, [category, year]);

  // A new filter starts from its first batch again (render-time reset, the
  // same pattern as LabsGallery — no effect, no extra paint).
  const filterKey = `${category}|${year}`;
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

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: EVENT_PHOTOS.length };
    for (const cat of EVENT_CATEGORY_ORDER) c[cat] = 0;
    for (const p of EVENT_PHOTOS) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, []);

  const yearCounts = useMemo(() => {
    const c: Record<string, number> = { All: EVENT_PHOTOS.length };
    for (const y of EVENT_YEARS) c[String(y)] = 0;
    for (const p of EVENT_PHOTOS) {
      if (p.year !== null) c[String(p.year)] = (c[String(p.year)] ?? 0) + 1;
    }
    return c;
  }, []);

  return (
    <>
      {/* Filter strips (styles: ./gallery.css) */}
      <div className="gal-filters">
        <FilterRow
          label="Category"
          chips={[
            { value: "All" as const, label: "All", count: counts.All },
            ...EVENT_CATEGORY_ORDER
              .filter((c) => (counts[c] ?? 0) > 0)
              .map((c) => ({
                value: c,
                label: EVENT_CATEGORY_LABELS[c],
                count: counts[c] ?? 0,
              })),
          ]}
          active={category}
          onChange={(v) => setCategory(v as CategoryFilter)}
        />
        <FilterRow
          label="Year"
          chips={[
            { value: "All" as const, label: "All years", count: yearCounts.All },
            ...EVENT_YEARS.map((y) => ({
              value: y,
              label: String(y),
              count: yearCounts[String(y)] ?? 0,
            })),
          ]}
          active={year}
          onChange={(v) => setYear(v as YearFilter)}
        />
      </div>

      <div className="gal-status">
        <span className="gal-status-text">
          Showing {filtered.length} {filtered.length === 1 ? "photo" : "photos"}
          {category !== "All" && <> · {EVENT_CATEGORY_LABELS[category]}</>}
          {year !== "All" && <> · {year}</>}
        </span>
        {(category !== "All" || year !== "All") && (
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setYear("All");
            }}
            className="gal-reset"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Masonry */}
      <div
        className="bipe-masonry"
        style={{ marginTop: 22 }}
      >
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
            No photos match those filters.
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

      <p style={{ marginTop: 18, color: "var(--ink-3)", fontSize: 13.5, lineHeight: 1.7, maxWidth: "95ch" }}>
        <strong style={{ color: "var(--ink-2)", fontWeight: 600 }}>Albums in this gallery:</strong>{" "}
        {ALBUMS.join(" · ")}
      </p>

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
// FilterRow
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
