import { describe, it, expect } from "vitest";
import manifest from "./alumni-manifest.json";
import summary from "./placement-summary.json";
import { PLACEMENT_STATS, PLACEMENT_VERIFIED } from "./placement-stats";

/**
 * lib/placement-stats.ts reads lib/placement-summary.json — the manifest's
 * headline totals without its `alumni` / `drives` lists — so the browser
 * bundle doesn't carry the whole alumni directory (Dec 2026). The parser
 * (scripts/parse-placement-xlsx.py) writes both files from the same run.
 *
 * These checks fail if the two ever drift apart: e.g. the manifest was
 * regenerated or hand-edited and the summary wasn't committed with it, in
 * which case every placement number on the site would silently be stale.
 * Fix: re-run `python3 scripts/parse-placement-xlsx.py` and commit both.
 */
const manifestSummary = Object.fromEntries(
  Object.entries(manifest).filter(([key]) => key !== "alumni" && key !== "drives"),
);

describe("placement summary", () => {
  it("is exactly the manifest minus its alumni + drives lists", () => {
    expect(summary).toEqual(manifestSummary);
    // Same key order too, so the parser's output stays byte-stable.
    expect(Object.keys(summary)).toEqual(Object.keys(manifestSummary));
  });

  it("drives the public placement constants", () => {
    expect(PLACEMENT_STATS.totalPlacements).toBe(manifest.totalAlumni);
    expect(PLACEMENT_STATS.totalDrives).toBe(manifest.totalDrives);
    expect(PLACEMENT_STATS.topRecruiterName).toBe(manifest.topRecruiter.name);
    expect(PLACEMENT_STATS.topRecruiterCount).toBe(manifest.topRecruiter.count);
    expect(PLACEMENT_STATS.startYear).toBe(Number(manifest.years[0]));
    expect(PLACEMENT_STATS.endYear).toBe(Number(manifest.years[manifest.years.length - 1]));
    expect(PLACEMENT_VERIFIED.distinctRecruiters).toBe(manifest.distinctRecruiters);
    expect(PLACEMENT_VERIFIED.topRecruiters(3)).toEqual(
      Object.entries(manifest.recruiterCounts)
        .slice(0, 3)
        .map(([name, count]) => ({ name, count })),
    );
  });
});
