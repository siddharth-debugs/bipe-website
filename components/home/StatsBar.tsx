"use client";

import React from "react";
import { DATA, type Stat } from "@/lib/data";
import { Counter } from "@/components/ui/Counter";

/**
 * `items` is optional: the home server page passes the live array from
 * the home/stats PageSection so admin edits flow through. If the prop
 * is omitted (e.g. mounted from elsewhere) the static DATA.stats list
 * is the fallback.
 */
export const StatsBar = ({ items }: { items?: Stat[] } = {}) => {
  const list: Stat[] = items && items.length > 0 ? items : DATA.stats;
  return (
  <section className="section-tight">
    <div className="container">
      <div className="reveal bipe-stats" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", border: "1px solid var(--line)", borderRadius: 18, overflow: "hidden", background: "var(--white)" }}>
        {list.map((s, i) => {
          // Plain integer/comma values (`1,000`, `120`) go through Counter for
          // Indian digit grouping — it no longer counts up (2 Dec 2026), so
          // the real figure shows from the first paint. Anything with a colon,
          // hyphen, slash etc. (e.g. `1:20`) is rendered as-is.
          const isPlainNumber = /^\d[\d,]*\+?$/.test(s.num);
          return (
          <div key={i} style={{ padding: "28px 24px", borderRight: i < 4 ? "1px solid var(--line)" : "none" }}>
            <div className="serif" style={{ fontSize: 54, lineHeight: 1, color: "var(--brand)" }}>
              {isPlainNumber ? (
                <>
                  <Counter to={s.num.replace(/[^\d,]/g, "")} />
                  {s.num.includes("+") ? <span>+</span> : null}
                </>
              ) : (
                s.num
              )}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 10 }}>{s.label}</div>
            <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.sub}</div>
          </div>
          );
        })}
      </div>
    </div>
  </section>
  );
};
