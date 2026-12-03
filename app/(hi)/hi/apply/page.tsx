import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { metadataFor } from "@/lib/seo";
import { DATA } from "@/lib/data";
import { WhatsAppIcon } from "@/components/shell/Icons";
import { CLOSED_SESSION, ENTRANCE_EXAM, OPEN_SESSION } from "@/lib/admissionSeason";
import { ScrollToForm } from "@/app/(site)/apply/ScrollToForm";

// The same enquiry form as /apply, rendered in Hindi (lang="hi"). Only the
// wording changes; the payload /api/submit receives is identical, so the CRM
// and the admin Inbox treat a Hindi enquiry exactly like an English one.
// Dynamic import keeps zod + react-hook-form out of the shared chunk, as on
// /apply.
const ApplyView = dynamic(() => import("@/app/(site)/apply/ApplyView").then((m) => m.ApplyView));

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("hiApply");
}

export default function Page() {
  const C = DATA.contact;
  return (
    <div className="page-enter hi-page">
      <section className="section bipe-pad" style={{ position: "relative", overflow: "hidden", paddingTop: 64, paddingBottom: 40 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: -180, top: -120, width: 460, height: 460, borderRadius: "50%", background: "color-mix(in oklab, var(--brand) 22%, transparent)", filter: "blur(120px)", pointerEvents: "none" }} />
        <div className="container" style={{ position: "relative" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div className="eyebrow">पूछताछ · सत्र {OPEN_SESSION}</div>
            <Link href="/apply" hrefLang="en-IN" lang="en" style={{ fontSize: 13.5, color: "var(--ink-3)", textDecoration: "underline", textUnderlineOffset: 3 }}>
              Read in English
            </Link>
          </div>
          <h1 className="bipe-h1" style={{ marginTop: 16, maxWidth: "22ch" }}>
            अपनी जानकारी भेजें — <span style={{ color: "var(--brand)" }}>हम कॉल करेंगे।</span>
          </h1>
          <p className="lead" style={{ marginTop: 20, maxWidth: "62ch" }}>
            यह फ़ॉर्म सत्र {OPEN_SESSION} के लिए है, {ENTRANCE_EXAM} के ज़रिए। एक छोटा फ़ॉर्म, और 24 घंटे के भीतर एडमिशन टीम का फ़ोन — हिंदी या अंग्रेज़ी में। कोई फ़ीस नहीं, कोई बाध्यता नहीं। (सत्र {CLOSED_SESSION} बंद है।)
          </p>
          <div style={{ marginTop: 22, display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", maxWidth: 760 }}>
            {[
              ["24 घंटे", "में फ़ोन या WhatsApp पर जवाब"],
              ["हिंदी / English", "जिसमें आप सहज हों"],
              ["मुफ़्त", "मार्गदर्शन, कोई बाध्यता नहीं"],
            ].map(([k, v]) => (
              <div key={k} className="card" style={{ padding: "14px 16px", background: "var(--white)" }}>
                <div style={{ fontWeight: 700, color: "var(--brand)", fontSize: 18 }}>{k}</div>
                <div style={{ marginTop: 4, color: "var(--ink-2)", fontSize: 14 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ScrollToForm />
      <ApplyView lang="hi" />

      <section className="section-tight">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="eyebrow">या सीधे बात करें</div>
          <div className="row" style={{ marginTop: 14, gap: 12, flexWrap: "wrap" }}>
            <a href={C.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-lg">
              <WhatsAppIcon /> WhatsApp {C.whatsappPhone}
            </a>
            <a href={`tel:${C.phone}`} className="btn btn-ghost btn-lg">
              कॉल करें {C.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
