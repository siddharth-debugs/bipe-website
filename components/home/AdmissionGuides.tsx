import React from "react";
import Link from "next/link";
import { ArrowIcon } from "@/components/shell/Icons";
import { HOME_GUIDES } from "@/lib/homeGuides";

/**
 * "Guides for applicants": three short lists of links, placed after the
 * JEECUP steps for someone still deciding. The links live in
 * lib/homeGuides.ts, with the reason for the section.
 *
 * prefetch={false}: twelve links in view together would otherwise each
 * fetch a page in the background, which is a lot on mobile data.
 */
export const AdmissionGuides = () => (
  <section className="section" aria-labelledby="home-guides-title">
    <div className="container">
      <div className="reveal" style={{ marginBottom: 36 }}>
        <div className="eyebrow">Guides for applicants</div>
        <h2 id="home-guides-title" className="bipe-h1" style={{ marginTop: 14, maxWidth: "20ch" }}>
          Read up <span className="serif">before you apply.</span>
        </h2>
      </div>
      <div className="grid bipe-grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 20 }}>
        {HOME_GUIDES.map((group) => (
          <div
            key={group.title}
            lang={group.lang}
            className="reveal"
            style={{ padding: "26px 28px 14px", background: "var(--white)", border: "1px solid var(--line)", borderRadius: 18 }}
          >
            <h3 className="bipe-h3">{group.title}</h3>
            <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0 }}>
              {group.guides.map((g) => (
                <li key={g.path} style={{ borderTop: "1px solid var(--line)" }}>
                  <Link
                    href={g.path}
                    prefetch={false}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "14px 0", color: "inherit", textDecoration: "none" }}
                  >
                    <span>
                      <span style={{ display: "block", fontWeight: 600, fontSize: 15.5, lineHeight: 1.4 }}>{g.label}</span>
                      <span style={{ display: "block", marginTop: 2, fontSize: 13.5, lineHeight: 1.5, color: "var(--ink-2)" }}>{g.hint}</span>
                    </span>
                    <span aria-hidden="true" style={{ flexShrink: 0, color: "var(--brand)" }}><ArrowIcon size={14} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);
