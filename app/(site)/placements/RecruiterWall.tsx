"use client";

/**
 * Recruiter marquee + name plates for /placements (styles: placements.css,
 * .pl-mq-* / .pl-rec-*).
 *
 * A client component that receives only the list of names: as server
 * output, the marquee (every name twice, for the seamless loop) and the
 * name plates were serialised a second time into the page's inline React
 * payload. The markup is still server-rendered into the HTML, so every
 * recruiter name remains in the page source.
 */
export function RecruiterWall({
  names,
  startYear,
  endYear,
}: {
  names: string[];
  startYear: number | string;
  endYear: number | string;
}) {
  return (
    <>
      {/* Marquee strip */}
      <div className="marquee pl-mq">
        <div className="marquee-track" style={{ animationDuration: "55s" }}>
          {[0, 1].flatMap((i) =>
            names.map((r, j) => (
              <span key={`${i}-${j}`} className="pl-mq-item">
                {r}
                <span className="pl-mq-dot">●</span>
              </span>
            )),
          )}
        </div>
      </div>

      {/* Recruiter tiles — bordered name plates */}
      <div className="container pl-rec-wrap">
        <div className="pl-rec-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {names.map((r) => (
            <div key={r} className="pl-rec">
              <span aria-hidden="true" className="pl-rec-dot" />
              <span className="pl-rec-name">{r}</span>
            </div>
          ))}
          <div className="pl-rec-more">
            + {Math.max(0, 44 - names.length)} more
          </div>
        </div>
        {/* textAlign stays inline: globals.css's mobile safety net keys on
            [style*="text-align:right"]. */}
        <div className="pl-rec-note" style={{ textAlign: "right" }}>
          All names cross-checked against placement-cell records · {startYear}–{endYear}
        </div>
      </div>
    </>
  );
}
