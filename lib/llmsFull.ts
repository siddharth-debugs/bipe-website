import { buildLlmsTxt } from "@/lib/llmsTxt";
import { ROUTES, SITE_URL } from "@/lib/routes";
import { DATA, type FAQItem } from "@/lib/data";
import { getBranchesMapped, getPageSection } from "@/lib/content";
import { BRANCH_DETAIL } from "@/lib/branchContent";
import { JEECUP_RESOURCES, type JeecupResource } from "@/lib/jeecup-resources";
import { BTEUP_RESOURCES, type BteupResource } from "@/lib/bteup-resources";
import { CATCHMENTS, EASTERN_UP_HUB_PATH, catchmentHref, hasOwnPage, type Catchment } from "@/lib/catchments";
import { HI_PAGES, type HiBlock, type HindiPageData } from "@/lib/hindiPages";
import { BLOG_POSTS, type BlogPost, type BlogSection } from "@/lib/blogPosts";
import { getPostFaq, htmlToText } from "@/lib/blogFaqs";

/**
 * /llms-full.txt — the full-text companion to /llms.txt (the llmstxt.org
 * convention): one Markdown file an AI assistant can read instead of
 * crawling a hundred pages. Served by app/(site)/llms-full.txt/route.ts.
 *
 * It opens with /llms.txt word for word (buildLlmsTxt(), so every drift
 * check there runs here too), then reproduces the pages that are built
 * from structured data, read from the same modules those pages render:
 *
 *   programmes     lib/branchContent.ts + the CMS-first branch facts
 *   FAQ            the CMS home/faq section, else DATA.faq (as /faq does)
 *   JEECUP, BTEUP  lib/jeecup-resources.ts, lib/bteup-resources.ts
 *   districts      lib/catchments.ts: everything for the four districts
 *                  with their own page, and for the rest only what the
 *                  combined /polytechnic-in-eastern-up page shows
 *   Hindi pages    lib/hindiPages.ts
 *   blog           lib/blogPosts.ts + lib/blogFaqs.ts, every post
 *
 * Nothing in this file is typed by hand, so no fact has a second copy to
 * keep in sync. Pages whose copy lives in their own TSX (fees, hostel,
 * about, …) are covered by the facts and links of the /llms.txt part.
 * Conversion cards (blog `cta` sections, page CTAs) are left out: they
 * are buttons, not information.
 */

/* ───────────────────────────── text helpers ───────────────────────────── */

/** Absolute URL for a site path. Full URLs, mailto: and tel: pass through. */
export function absoluteUrl(href: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  return `${SITE_URL}${href.startsWith("/") ? href : `/${href}`}`;
}

/** `marker` around the text, keeping edge spaces outside so words stay apart. */
function wrap(marker: string, inner: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner);
  if (!m || !m[2]) return inner;
  return `${m[1]}${marker}${m[2]}${marker}${m[3]}`;
}

/**
 * Markdown for an HTML snippet that the site renders through
 * dangerouslySetInnerHTML (blog paragraphs, list items, callouts, table
 * cells). Links become [text](absolute URL), in-page #anchors lose their
 * link, <strong>/<b> and <em>/<i> become ** and *, and htmlToText() then
 * strips the remaining tags, decodes entities and collapses whitespace,
 * exactly as it does for the blog FAQ JSON-LD.
 */
export function htmlToMarkdown(html: string): string {
  const md = html
    .replace(
      /<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi,
      (_m, _q, href: string, inner: string) => {
        const text = inner.replace(/<[^>]*>/g, "").trim();
        if (!text) return "";
        if (href.startsWith("#")) return text;
        return `[${text}](${absoluteUrl(href)})`;
      },
    )
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner: string) => wrap("**", inner))
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner: string) => wrap("*", inner));
  return htmlToText(md);
}

/** A plain-text field (rendered as text, never as HTML): whitespace only. */
const plain = (s: string): string => s.replace(/\s+/g, " ").trim();

function mdTable(headers: string[], rows: string[][], cell: (s: string) => string): string {
  const esc = (s: string) => cell(s).replace(/\|/g, "\\|");
  return [
    `| ${headers.map(esc).join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((r) => `| ${r.map(esc).join(" | ")} |`),
  ].join("\n");
}

function faqLines(items: readonly { q: string; a: string }[]): string {
  return items.map((f) => `**Q: ${plain(f.q)}**\n${plain(f.a)}`).join("\n\n");
}

/** Blocks joined by blank lines, empty ones dropped. */
const blocks = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter((p): p is string => typeof p === "string" && p.trim() !== "").join("\n\n");

/** One reproduced page: a "##" heading and its URL, then its text. */
function pageDoc(title: string, path: string, ...parts: (string | false | null | undefined)[]): string {
  return blocks(`## ${plain(title)}\n\nSource: ${absoluteUrl(path)}`, ...parts);
}

/** The ROUTES path for a page, failing the build if it is gone or noindex. */
function routedPath(path: string, what: string): string {
  const route = Object.values(ROUTES).find((r) => r.path === path);
  if (!route) throw new Error(`llms-full.txt: ${what} has no route at "${path}" in lib/routes.ts — page removed?`);
  if (route.noindex) throw new Error(`llms-full.txt: ${what} is at "${path}", which is noindex — leave it out`);
  return path;
}

/* ───────────────────────────── page renderers ─────────────────────────── */

function programmeDoc(b: (typeof DATA.branches)[number]): string {
  const d = BRANCH_DETAIL[b.slug];
  if (!d) throw new Error(`llms-full.txt: branch "${b.slug}" has no BRANCH_DETAIL entry`);
  return pageDoc(
    `Programme: ${b.name} (3-year diploma)`,
    `/courses/${b.slug}`,
    `BTEUP code ${b.code} · ${b.seats} seats · annual tuition ₹${b.fee} (AFRC-approved, 2026-27)`,
    plain(d.intro),
    `### Semester plan\n\n${d.semesters
      .map((s) => `- Semester ${s.semester} — ${plain(s.theme)}: ${s.subjects.map(plain).join(", ")}`)
      .join("\n")}\n\nIndicative, per the BTEUP curriculum; the official syllabus is the BTEUP gazette (https://bteup.ac.in).`,
    `### Labs\n\n${d.labs.map((l) => `- **${plain(l.name)}**: ${plain(l.body)}`).join("\n")}`,
    `### Careers\n\n${d.careers.map((c) => `- ${plain(c)}`).join("\n")}`,
    `### Recruiters\n\n${d.recruiters.map(plain).join(", ")}`,
    d.faqs.length > 0 && `### FAQ\n\n${faqLines(d.faqs)}`,
    d.deeperReading &&
      `Further reading: [${plain(d.deeperReading.label)}](${absoluteUrl(`/blog/${d.deeperReading.slug}`)}) — ${plain(d.deeperReading.summary)}`,
  );
}

function faqDoc(items: FAQItem[]): string {
  const cats = [...new Set(items.map((f) => f.cat))];
  return pageDoc(
    "Frequently asked questions",
    routedPath("/faq", "the FAQ"),
    ...cats.map((cat) => `### ${plain(cat)}\n\n${faqLines(items.filter((f) => f.cat === cat))}`),
  );
}

type Resource = JeecupResource | BteupResource;

function resourceDoc(kind: string, r: Resource): string {
  const path = routedPath(`/${r.slug}`, `${kind} guide "${r.slug}"`);
  const alert = "heroAlert" in r ? r.heroAlert : undefined;
  const tables = "tables" in r ? r.tables : undefined;
  const branchLinks = "branchLinks" in r ? r.branchLinks : undefined;
  const cycle = "cycleLabel" in r && r.cycleLabel ? ` (${r.cycleLabel} record)` : "";
  return pageDoc(
    `${kind}: ${r.shortTitle}${cycle}`,
    path,
    `**${plain(`${r.headline} ${r.headlineAccent}`)}**`,
    alert && `> ${plain(alert.badge)}: ${plain(alert.text)}`,
    plain(r.lead),
    r.quickStats.length > 0 &&
      `### At a glance\n\n${r.quickStats
        .map((s) => `- ${plain(s.label)}: ${plain(s.value)}${s.sub ? ` (${plain(s.sub)})` : ""}`)
        .join("\n")}`,
    branchLinks &&
      blocks(
        `### ${plain(branchLinks.heading)}`,
        branchLinks.intro && plain(branchLinks.intro),
        branchLinks.branches
          .map((b) => `- [${plain(b.label)}](${absoluteUrl(b.href)}) (${plain(b.code)})${b.summary ? `: ${plain(b.summary)}` : ""}`)
          .join("\n"),
      ),
    ...(tables ?? []).map((t) =>
      blocks(
        `### ${plain(t.heading)}`,
        t.intro && plain(t.intro),
        mdTable(t.columns, t.rows, plain),
        t.note && `${plain(t.note)}${t.noteLink ? ` [${plain(t.noteLink.label)}](${absoluteUrl(t.noteLink.href)})` : ""}`,
      ),
    ),
    r.steps.length > 0 &&
      `### Step by step\n\n${r.steps.map((s, i) => `${i + 1}. **${plain(s.title)}** — ${plain(s.body)}`).join("\n")}`,
    r.checklist &&
      blocks(
        `### ${plain(r.checklist.heading)}`,
        r.checklist.intro && plain(r.checklist.intro),
        r.checklist.items.map((it) => `- ${plain(it)}`).join("\n"),
      ),
    r.contacts &&
      blocks(
        `### ${plain(r.contacts.heading)}`,
        r.contacts.items
          .map((c) => `- ${plain(c.label)}: ${plain(c.value)}${c.href && !c.value.includes(c.href) ? ` (${absoluteUrl(c.href)})` : ""}`)
          .join("\n"),
      ),
    r.faqs.length > 0 && `### FAQ\n\n${faqLines(r.faqs)}`,
  );
}

function districtDoc(c: Catchment): string {
  const href = catchmentHref(c);
  const own = hasOwnPage(c);
  if (own) routedPath(href, `district "${c.slug}"`);
  else routedPath(EASTERN_UP_HUB_PATH, "the combined eastern-UP page");
  const g = c.governmentOption;
  // The combined page shows the route, the branch angle, the travel
  // narrative and the government option; a standalone page shows all.
  return pageDoc(
    `Polytechnic near ${c.town} (${c.state})`,
    href,
    `Distance from BIPE, Phoolpur (Varanasi): ${c.distanceKm} km by road, ${plain(c.roadTime)}. ` +
      (own ? `By rail: ${plain(c.railTime)}. ` : "") +
      `Nearest station: ${plain(c.nearestStation)}. Highways: ${plain(own ? c.highways : c.highways.split(",")[0])}.`,
    own && plain(c.econProfile),
    own &&
      `### Why BIPE suits ${plain(c.town)} students\n\n${c.whyBipeReasons
        .map((r) => `- **${plain(r.headline)}**: ${plain(r.body)}`)
        .join("\n")}`,
    `### Branch fit\n\n${plain(c.branchAngle)}`,
    own && `### Local polytechnic landscape\n\n${plain(c.localContext)}`,
    `### Getting there\n\n${plain(c.transitNarrative)}`,
    `### The government option: ${plain(g.primary)}\n\n${plain(g.description)}\n\nWhen the government route fits: ${plain(g.whenGovernment)}\n\nWhen BIPE fits: ${plain(g.whenBipe)}`,
    own && `### Alumni\n\n${plain(c.alumniNote)}`,
    own && c.faqs.length > 0 && `### FAQ\n\n${faqLines(c.faqs)}`,
  );
}

function hiBlockText(b: HiBlock): string {
  const head = `### ${plain(b.accent ? `${b.title} ${b.accent}` : b.title)}`;
  const intro = b.intro && plain(b.intro);
  const links =
    b.links && b.links.length > 0 && b.links.map((l) => `- [${plain(l.label)}](${absoluteUrl(l.href)})`).join("\n");
  switch (b.kind) {
    case "text":
      return blocks(head, intro, ...b.paras.map(plain), b.bullets && b.bullets.map((x) => `- ${plain(x)}`).join("\n"), links);
    case "steps":
      return blocks(head, intro, b.steps.map((s, i) => `${i + 1}. **${plain(s.title)}** — ${plain(s.body)}`).join("\n"), links);
    case "cards":
      return blocks(
        head,
        intro,
        b.cards
          .map(
            (c) =>
              `- **${plain(c.title)}**${c.meta ? ` (${plain(c.meta)})` : ""}: ${plain(c.body)}${c.link ? ` [${plain(c.link.label)}](${absoluteUrl(c.link.href)})` : ""}`,
          )
          .join("\n"),
        links,
      );
    case "table":
      return blocks(head, intro, mdTable(b.head, b.rows, plain), b.note && plain(b.note), links);
  }
}

function hindiDoc(p: HindiPageData): string {
  return pageDoc(
    `Hindi page: ${p.h1Accent ? `${p.h1} ${p.h1Accent}` : p.h1}`,
    routedPath(ROUTES[p.key].path, `Hindi page "${p.key}"`),
    plain(p.lead),
    p.facts
      .map((f) => `- ${plain(f.label)}: ${plain(f.value)}${f.sub ? ` (${plain(f.sub)})` : ""}`)
      .join("\n"),
    ...p.blocks.map(hiBlockText),
    p.faqs.length > 0 && `### अक्सर पूछे जाने वाले सवाल (FAQ)\n\n${faqLines(p.faqs)}`,
  );
}

function sectionText(s: BlogSection): string | null {
  switch (s.type) {
    case "h2":
      return `### ${plain(s.text)}`;
    case "h3":
      return `#### ${plain(s.text)}`;
    case "p":
      return htmlToMarkdown(s.html);
    case "ul":
      return s.items.map((it) => `- ${htmlToMarkdown(it)}`).join("\n");
    case "ol":
      return s.items.map((it, i) => `${i + 1}. ${htmlToMarkdown(it)}`).join("\n");
    case "callout":
      return `> ${s.title ? `**${plain(s.title)}** ` : ""}${htmlToMarkdown(s.html)}`;
    case "table":
      return blocks(mdTable(s.headers, s.rows, htmlToMarkdown), s.caption && `*${plain(s.caption)}*`);
    case "image":
      return `*Image: ${plain(s.caption ?? s.alt)}*`;
    case "cta":
      return null;
  }
}

function blogDoc(post: BlogPost): string {
  const faq = getPostFaq(post);
  const lang = (post.lang ?? "en-IN").toLowerCase().startsWith("hi") ? "Hindi" : "English";
  return pageDoc(
    `Blog: ${post.title}`,
    `/blog/${post.slug}`,
    `Published ${plain(post.date)} · ${plain(post.category)} · ${lang}`,
    ...post.sections.map(sectionText),
    // A body FAQ is already in the sections above; only add written ones.
    faq && !faq.inBody && `### FAQ\n\n${faqLines(faq.items)}`,
  );
}

/* ───────────────────────────── the file ──────────────────────────────── */

export async function buildLlmsFull(): Promise<string> {
  const [index, branches, faqSection] = await Promise.all([
    buildLlmsTxt(),
    getBranchesMapped(),
    getPageSection("home", "faq"),
  ]);

  // Same source and fallback as app/(site)/faq/page.tsx, so the text
  // here is the text on /faq.
  const rawFaq = faqSection && faqSection.is_published
    ? (faqSection.content as { items?: unknown }).items
    : undefined;
  const faq: FAQItem[] = Array.isArray(rawFaq) && rawFaq.length > 0 ? (rawFaq as FAQItem[]) : DATA.faq;

  const hindi = Object.values(HI_PAGES);
  const groups: { name: string; docs: string[] }[] = [
    { name: "Programmes", docs: branches.map(programmeDoc) },
    { name: "FAQ", docs: [faqDoc(faq)] },
    { name: "JEECUP guides", docs: JEECUP_RESOURCES.map((r) => resourceDoc("JEECUP guide", r)) },
    { name: "BTEUP student services", docs: BTEUP_RESOURCES.map((r) => resourceDoc("BTEUP guide", r)) },
    { name: "District guides", docs: CATCHMENTS.map(districtDoc) },
    { name: "Hindi pages", docs: hindi.map(hindiDoc) },
    { name: "Blog", docs: BLOG_POSTS.map(blogDoc) },
  ];

  const contents = groups.map((g) => `${g.name} (${g.docs.length})`).join(" · ");

  return `${index.trimEnd()}

---

# BIPE website — full text

The text of BIPE's programme pages, FAQ, JEECUP and BTEUP guides, district
guides, Hindi pages and blog posts, generated from the same data the website
renders. Each "##" section below is one page; its "Source:" line is that
page's URL. For anything else, follow the links in the index above.

Contents: ${contents}

${groups.flatMap((g) => g.docs).join("\n\n---\n\n")}
`;
}
