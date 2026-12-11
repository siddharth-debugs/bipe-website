"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Honeypot } from "@/components/shell/Honeypot";
import {
  ENTRANCE_EXAM,
  INSTITUTE_CODE,
  JEECUP_APPLY_URL,
  JEECUP_REG_CLOSES_SHORT,
  OPEN_SESSION,
  SOURCE_JEECUP_APPLY,
} from "@/lib/admissionSeason";
import { track } from "@/lib/analytics";
import { trackMetaEvent } from "@/lib/metaEvents";
import { useLang } from "@/lib/lang";
import {
  normaliseMobile,
  validateJeecupApply,
  type JeecupApplyErrors as FieldErrors,
} from "@/lib/jeecupApply";

/**
 * "Apply for JEECUP 2027" popup, opened from the header button (desktop
 * row and the mobile drawer — see Nav.tsx).
 *
 * The student gives a name and a mobile number; we save them as a lead,
 * then send the student on to the official JEECUP applicant portal
 * (JEECUP_APPLY_URL), where the real application happens.
 *
 * Storage: the `enquiry` ingest with source SOURCE_JEECUP_APPLY, the same
 * route Early Registration uses, so the row lands in the Django backend
 * (EnquirySubmission, with IP / user agent / timestamp), in the admin Inbox
 * under its own "JEECUP Apply" chip, and in the Sampark CRM, with no
 * backend migration. /api/submit validates the number again on the server.
 *
 * If saving fails for a reason that is not the student's input (network,
 * backend down, rate limit), the student still gets a link to the portal:
 * a failure on our side must not stand between them and the JEECUP form.
 */

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "redirecting"; name: string }
  | { state: "error"; message: string; allowContinue: boolean };

export function JeecupApplyModal({ onClose }: { onClose: () => void }) {
  const { lang } = useLang();
  const hi = lang === "hi";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const honeypotRef = useRef<HTMLInputElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);

  // Focus the first field on open; hand focus back to whatever opened the
  // popup (the header button) when it closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    nameRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.state === "sending" || status.state === "redirecting") return;

    const cleanName = name.trim().replace(/\s+/g, " ");
    const found = validateJeecupApply(cleanName, phone, hi);
    setErrors(found);
    if (found.name || found.phone) {
      setStatus({ state: "idle" });
      (found.name ? nameRef : phoneRef).current?.focus();
      return;
    }

    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "enquiry",
          name: cleanName,
          phone,
          branch: "",
          source: SOURCE_JEECUP_APPLY,
          message:
            `${ENTRANCE_EXAM} apply — clicked "Apply for ${ENTRANCE_EXAM}" in the site header ` +
            `and was sent to the JEECUP applicant portal (BIPE institute code ${INSTITUTE_CODE}, ` +
            `session ${OPEN_SESSION}).`,
          consent: true,
          website: honeypotRef.current?.value ?? "",
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (res.status === 400 && json.fieldErrors) {
        // The server disagreed with the input — show it on the field and
        // let the student fix it. No "continue" link: this one is theirs.
        const fe: FieldErrors = {};
        if (json.fieldErrors.name?.[0]) fe.name = json.fieldErrors.name[0];
        if (json.fieldErrors.phone?.[0]) fe.phone = json.fieldErrors.phone[0];
        setErrors(fe);
        setStatus({
          state: "error",
          message: hi ? "कृपया ऊपर दी गई जानकारी जाँचें।" : "Please check the details above.",
          allowContinue: false,
        });
        return;
      }
      if (!res.ok || !json.ok) {
        setStatus({
          state: "error",
          message: hi
            ? "आपकी जानकारी अभी सेव नहीं हो सकी। आप सीधे JEECUP पोर्टल पर आवेदन जारी रख सकते हैं।"
            : json.error && res.status === 429
              ? json.error
              : "We couldn't save your details just now. You can still continue to the JEECUP portal.",
          allowContinue: true,
        });
        return;
      }

      track("jeecup_apply_submit", { source: SOURCE_JEECUP_APPLY });
      void trackMetaEvent("Lead", { phone, custom: { form: SOURCE_JEECUP_APPLY } });
      setStatus({ state: "redirecting", name: cleanName.split(" ")[0] });
      // A beat to read the confirmation, then off to the official portal in
      // this tab. Same-tab on purpose: a new tab opened after an await is
      // blocked as a popup by mobile Safari and most in-app browsers.
      window.setTimeout(() => window.location.assign(JEECUP_APPLY_URL), 1200);
    } catch {
      setStatus({
        state: "error",
        message: hi
          ? "नेटवर्क की समस्या। आप सीधे JEECUP पोर्टल पर आवेदन जारी रख सकते हैं।"
          : "Network problem. You can still continue to the JEECUP portal.",
        allowContinue: true,
      });
    }
  }

  const sending = status.state === "sending";

  return (
    <div
      className="inq-backdrop inq-sheet"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="jeecup-apply-title"
        className="inq-card inq-sheet-card"
      >
        <button
          type="button"
          aria-label={hi ? "बंद करें" : "Close"}
          onClick={onClose}
          className="inq-close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="inq-head jeecup-apply-head">
          <div className="inq-eyebrow">
            {hi ? `आवेदन खुले हैं · अंतिम तिथि ${JEECUP_REG_CLOSES_SHORT}` : `Registration open · last date ${JEECUP_REG_CLOSES_SHORT}`}
          </div>
          <h2 id="jeecup-apply-title" className="inq-title">
            {hi ? `${ENTRANCE_EXAM} के लिए आवेदन करें` : `Apply for ${ENTRANCE_EXAM}`}
          </h2>
          <p className="inq-sub">
            {hi
              ? `अपना नाम और मोबाइल नंबर दें — फिर हम आपको आधिकारिक JEECUP पोर्टल पर ले जाएँगे। विकल्प भरते समय BIPE का कोड ${INSTITUTE_CODE} चुनें।`
              : `Leave your name and mobile, then we take you to the official JEECUP portal. When you fill your choices, pick BIPE — institute code ${INSTITUTE_CODE}.`}
          </p>
        </div>

        {status.state === "redirecting" ? (
          <div className="inq-success" role="status">
            <div className="inq-success-badge" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3>{hi ? `धन्यवाद, ${status.name}!` : `Thank you, ${status.name}!`}</h3>
            <p>{hi ? "आपको JEECUP पोर्टल पर ले जाया जा रहा है…" : "Taking you to the JEECUP portal…"}</p>
            <p style={{ marginTop: 10 }}>
              <a href={JEECUP_APPLY_URL} className="jeecup-apply-continue">
                {hi ? "अगर पेज न खुले, यहाँ टैप करें" : "Not moving? Tap here"}
              </a>
            </p>
          </div>
        ) : (
          <form className="inq-form" onSubmit={onSubmit} noValidate>
            <Honeypot ref={honeypotRef} />

            <label className="inq-field">
              <span>{hi ? "छात्र का नाम *" : "Student's name *"}</span>
              <input
                ref={nameRef}
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                }}
                placeholder={hi ? "पूरा नाम" : "Full name"}
                autoComplete="name"
                maxLength={100}
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "jeecup-apply-name-err" : undefined}
              />
              {errors.name && (
                <em id="jeecup-apply-name-err" className="jeecup-apply-field-err">{errors.name}</em>
              )}
            </label>

            <label className="inq-field">
              <span>{hi ? "मोबाइल नंबर *" : "Mobile number *"}</span>
              <div className="jeecup-apply-phone">
                <b aria-hidden="true">+91</b>
                <input
                  ref={phoneRef}
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(normaliseMobile(e.target.value));
                    if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                  placeholder={hi ? "10 अंकों का नंबर" : "10-digit number"}
                  autoComplete="tel-national"
                  required
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "jeecup-apply-phone-err" : undefined}
                />
              </div>
              {errors.phone && (
                <em id="jeecup-apply-phone-err" className="jeecup-apply-field-err">{errors.phone}</em>
              )}
            </label>

            {status.state === "error" && (
              <div className="inq-error" role="alert">
                {status.message}
                {status.allowContinue && (
                  <>
                    {" "}
                    <a href={JEECUP_APPLY_URL} className="jeecup-apply-continue">
                      {hi ? "JEECUP पोर्टल खोलें →" : "Open the JEECUP portal →"}
                    </a>
                  </>
                )}
              </div>
            )}

            <button type="submit" className="inq-submit" disabled={sending}>
              {sending ? (
                <>
                  <span className="inq-spinner" aria-hidden="true" />
                  {hi ? "सेव हो रहा है…" : "Saving…"}
                </>
              ) : (
                <>
                  {hi ? "आवेदन करें" : "Apply"}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>

            <div className="inq-direct">
              {hi
                ? "आपका नंबर केवल BIPE एडमिशन टीम के पास रहेगा।"
                : "Your number stays with BIPE admissions only."}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
