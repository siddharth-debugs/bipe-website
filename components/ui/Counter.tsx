/**
 * Stat number — renders the real figure, always.
 *
 * HISTORY
 * - Until 3 Sep 2026 this initialised at 0, so the server HTML said
 *   "0 Acres · 0 Books" to every crawler. Fixed by seeding the real value.
 * - Until 2 Dec 2026 it still rewound to 0 after hydration and counted up
 *   when scrolled into view. Anyone glancing mid-animation — a parent on a
 *   slow phone, a screenshot, a screen reader announcing the region — read
 *   "1 Years on record" or a "2 Acre" campus (the 29 Nov site review caught
 *   exactly that). The count-up is gone: the number is right from the first
 *   paint to the last. The motion lives in the surrounding `.reveal` block
 *   (the stats bar fades and rises in as a whole), which is decoration and
 *   can never show a wrong figure.
 *
 * Same props as before, so every caller (home stats bar, /campus, /faculty,
 * /placements, /admission, /about) is unchanged. `duration` is accepted and
 * ignored for compatibility.
 */

/** Digits only: "8,428" → 8428, "₹30,150" → 30150, "100" → 100. */
function parseTarget(to: string): number {
  return parseFloat(String(to).replace(/[^\d.]/g, "")) || 0;
}

export function Counter({ to, suffix = "" }: { to: string; duration?: number; suffix?: string }) {
  const num = parseTarget(to);
  const display = String(to).includes(",") ? num.toLocaleString("en-IN") : String(num);
  return <span>{display}{suffix}</span>;
}
