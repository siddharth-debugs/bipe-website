import type { CSSProperties, ReactNode } from "react";

/**
 * Wraps one homepage section that starts below the first screen so the
 * browser can skip laying it out and painting it until the visitor scrolls
 * near it (`content-visibility: auto`, the `.cv-auto` rule in
 * app/globals.css). Nothing about the section's look changes: once it is
 * within reach of the viewport it renders exactly as before, `.reveal`
 * entrances included.
 *
 * Why (Dec 2026 mobile Lighthouse): the homepage is ~16,500 px tall on a
 * phone, and the first layout after the page content is revealed was
 * laying out all of it while the hero photo — the Largest Contentful Paint
 * — was waiting to be drawn. Skipped sections also don't trigger their
 * below-the-fold font files (e.g. the latin-ext faces pulled in by a "₹"
 * further down) or their lazy images inside that critical window.
 *
 * `h` / `hLg` are the section's typical rendered height on phones and on
 * desktop. The browser reserves that much space for a section it hasn't
 * rendered yet, so the scrollbar and the page length stay realistic; after
 * the first render it remembers the real height (`auto`), so the estimate
 * only has to be in the right ballpark.
 */
export function BelowFold({ h, hLg, children }: { h: number; hLg: number; children: ReactNode }) {
  return (
    <div className="cv-auto" style={{ "--cv-h": `${h}px`, "--cv-h-lg": `${hLg}px` } as CSSProperties}>
      {children}
    </div>
  );
}
