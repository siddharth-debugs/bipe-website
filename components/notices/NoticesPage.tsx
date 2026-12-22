import Link from "next/link";
import React from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "@/components/shell/Icons";
import { DATA } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo";
import { toHindiDate } from "@/lib/hindi";
import { NOTICE_CATEGORY_LABEL, formatNoticeDate, splitNotices, type Notice } from "@/lib/notices";

/**
 * /notices and /hi/notices (Dec 2026). One template, two languages; the
 * notices themselves live in lib/notices.ts. Server-rendered and
 * revalidated hourly by the two route files, so a notice moves to "Past
 * notices" the day after its `expiresISO` without a deploy.
 */

type Lang = "en" | "hi";

const T = {
  en: {
    crumbs: [{ name: "Home", path: "/" }, { name: "Notices & Circulars", path: "/notices" }],
    eyebrow: "Notices & Circulars",
    title: "Official notices for applicants and students.",
    lead: "JEECUP admissions, BTEUP exams and results, scholarships and the diploma-to-B.Tech route. Each notice links to the official document it comes from, and its dates are copied from that document. Always confirm on the official website before you act.",
    switchLabel: "हिंदी में पढ़ें",
    switchHref: "/hi/notices",
    switchLang: "hi",
    current: "Current notices",
    none: "No current notices. New ones appear here as soon as they are issued.",
    past: "Past notices",
    issued: (n: Notice) => `${n.source} · ${formatNoticeDate(n.issuedISO)}`,
    pinned: "Important",
    official: (n: Notice) => n.officialLabel,
    guide: (n: Notice) => (n.guide ? { href: n.guide.path, label: n.guide.label } : null),
    aboutTitle: "Where these notices come from",
    about: [
      "Only official websites: JEECUP (jeecup.admissions.nic.in), BTEUP and its exam portal, UP Scholarship (scholarship.up.gov.in), AICTE and the National Scholarship Portal, and UPTAC for diploma holders moving to B.Tech.",
      "BIPE checks these sites every morning. A notice is added only after its dates have been read in the official document.",
    ],
    helpTitle: "Not sure what a notice means for you?",
    helpBody: "The BIPE admissions team explains in English or Hindi, Monday to Saturday.",
    whatsapp: "WhatsApp us",
    call: "Call",
  },
  hi: {
    crumbs: [{ name: "होम", path: "/hi" }, { name: "सूचनाएँ और परिपत्र", path: "/hi/notices" }],
    eyebrow: "सूचनाएँ और परिपत्र",
    title: "आवेदकों और छात्रों के लिए आधिकारिक सूचनाएँ",
    lead: "JEECUP एडमिशन, BTEUP की परीक्षा और रिज़ल्ट, छात्रवृत्ति, और डिप्लोमा के बाद B.Tech का रास्ता। हर सूचना उसके मूल आधिकारिक दस्तावेज़ से जुड़ी है और तारीखें वहीं से ली गई हैं। कोई भी कदम उठाने से पहले आधिकारिक वेबसाइट पर ज़रूर जाँच लें।",
    switchLabel: "Read in English",
    switchHref: "/notices",
    switchLang: "en",
    current: "मौजूदा सूचनाएँ",
    none: "अभी कोई मौजूदा सूचना नहीं है। नई सूचना जारी होते ही यहाँ दिखेगी।",
    past: "पुरानी सूचनाएँ",
    issued: (n: Notice) => `${n.source} · ${toHindiDate(formatNoticeDate(n.issuedISO))}`,
    pinned: "ज़रूरी",
    official: (n: Notice) => n.officialLabelHi,
    guide: (n: Notice) => (n.guide ? { href: n.guide.pathHi ?? n.guide.path, label: n.guide.labelHi } : null),
    aboutTitle: "ये सूचनाएँ कहाँ से आती हैं",
    about: [
      "सिर्फ़ आधिकारिक वेबसाइटें: JEECUP (jeecup.admissions.nic.in), BTEUP और उसका परीक्षा पोर्टल, UP Scholarship (scholarship.up.gov.in), AICTE और नेशनल स्कॉलरशिप पोर्टल, और डिप्लोमा के बाद B.Tech के लिए UPTAC।",
      "BIPE हर सुबह इन वेबसाइटों को देखता है। कोई सूचना तभी जोड़ी जाती है जब उसकी तारीखें आधिकारिक दस्तावेज़ में पढ़ ली गई हों।",
    ],
    helpTitle: "किसी सूचना का मतलब समझ नहीं आया?",
    helpBody: "BIPE की एडमिशन टीम हिंदी या अंग्रेज़ी में समझाती है, सोमवार से शनिवार।",
    whatsapp: "WhatsApp करें",
    call: "कॉल करें",
  },
} as const;

function NoticeCard({ n, lang }: { n: Notice; lang: Lang }) {
  const t = T[lang];
  const title = lang === "hi" ? n.titleHi : n.title;
  const body = lang === "hi" ? n.bodyHi : n.body;
  const guide = t.guide(n);
  return (
    <article id={n.id} className="card" style={{ padding: 24, scrollMarginTop: 96 }}>
      <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <span className={n.category === "exam" ? "pill pill-accent" : "pill"}>{NOTICE_CATEGORY_LABEL[n.category][lang]}</span>
        {n.pinned ? <span className="pill pill-dark">{t.pinned}</span> : null}
        <span style={{ fontSize: 13, color: "var(--ink-3)" }}>{t.issued(n)}</span>
      </div>
      <h3 className="bipe-h3" style={{ marginTop: 12 }}>{title}</h3>
      {body.map((p, i) => (
        <p key={i} style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 15, lineHeight: 1.7 }}>{p}</p>
      ))}
      <div className="row" style={{ marginTop: 16, gap: 10, flexWrap: "wrap" }}>
        <a href={n.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          {t.official(n)} <ArrowIcon size={14} />
        </a>
        {guide ? (
          <Link href={guide.href} className="btn btn-ghost">
            {guide.label}
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export default function NoticesPage({ lang }: { lang: Lang }) {
  const t = T[lang];
  const { current, past } = splitNotices();
  const C = DATA.contact;

  return (
    <div className={lang === "hi" ? "page-enter hi-page" : "page-enter"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([...t.crumbs])) }} />

      <PageHeader eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        <div style={{ marginTop: 16 }}>
          <Link href={t.switchHref} hrefLang={t.switchLang === "hi" ? "hi-IN" : "en-IN"} lang={t.switchLang} style={{ fontSize: 13.5, color: "var(--ink-3)", textDecoration: "underline", textUnderlineOffset: 3 }}>
            {t.switchLabel}
          </Link>
        </div>
      </PageHeader>

      <section className="section">
        <div className="container" style={{ maxWidth: 880 }}>
          <h2 className="bipe-h2">{t.current}</h2>
          {current.length ? (
            <div style={{ display: "grid", gap: 16, marginTop: 22 }}>
              {current.map((n) => <NoticeCard key={n.id} n={n} lang={lang} />)}
            </div>
          ) : (
            <p style={{ marginTop: 16, color: "var(--ink-2)" }}>{t.none}</p>
          )}

          {past.length ? (
            <>
              <h2 className="bipe-h2" style={{ marginTop: 48 }}>{t.past}</h2>
              <ul style={{ marginTop: 16, paddingLeft: 20, color: "var(--ink-2)", fontSize: 15, lineHeight: 1.8 }}>
                {past.slice(0, 20).map((n) => (
                  <li key={n.id}>
                    <a href={n.officialUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--brand)" }}>
                      {lang === "hi" ? n.titleHi : n.title}
                    </a>{" "}
                    <span style={{ color: "var(--ink-3)", fontSize: 13 }}>({t.issued(n)})</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
            <div className="card" style={{ padding: 24 }}>
              <h2 className="bipe-h3">{t.aboutTitle}</h2>
              {t.about.map((p, i) => (
                <p key={i} style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.7 }}>{p}</p>
              ))}
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h2 className="bipe-h3">{t.helpTitle}</h2>
              <p style={{ marginTop: 10, color: "var(--ink-2)", fontSize: 14.5, lineHeight: 1.7 }}>{t.helpBody}</p>
              <div className="row" style={{ marginTop: 16, gap: 10, flexWrap: "wrap" }}>
                <a href={C.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                  <WhatsAppIcon /> {t.whatsapp}
                </a>
                <a href={`tel:${C.phone}`} className="btn btn-ghost">
                  <PhoneIcon /> {t.call} {C.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
