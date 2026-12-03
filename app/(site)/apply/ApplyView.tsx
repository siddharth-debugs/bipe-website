"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch, Controller, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DATA } from "@/lib/data";
import { ArrowIcon, WhatsAppIcon } from "@/components/shell/Icons";
import { FormSelect } from "@/components/ui/FormSelect";
import { Honeypot } from "@/components/shell/Honeypot";
import { track } from "@/lib/analytics";
import { trackMetaEvent } from "@/lib/metaEvents";
import {
  applyFormSchema,
  applyDefaults,
  BRANCH_OPTIONS,
  CATEGORY_OPTIONS,
  type ApplyFormData,
} from "@/lib/validation";
import { CLOSED_SESSION, ENTRANCE_EXAM, OPEN_SESSION } from "@/lib/admissionSeason";
import type { Lang } from "@/lib/lang";
import {
  BRANCH_LABEL_HI,
  CATEGORY_LABEL_HI,
  NETWORK_ERROR_HI,
  SUBMIT_FAILED_HI,
  toHindiMessage,
} from "@/lib/formsHi";

type SubmitStatus =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; ref: string }
  | { state: "error"; message: string };

/**
 * `lang` (Dec 2026): "hi" renders this same form in Hindi for /hi/apply.
 * Only what the visitor reads changes; the submitted payload (field names,
 * English option values, formType) is identical, so /api/submit, the CRM
 * and the admin Inbox see no difference.
 */
export function ApplyView({ lang = "en" }: { lang?: Lang } = {}) {
  const hi = lang === "hi";
  const t = (en: string, hiText: string) => (hi ? hiText : en);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>({ state: "idle" });
  const honeypotRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ApplyFormData>({
    resolver: zodResolver(applyFormSchema),
    defaultValues: { ...applyDefaults, visit: "no", consent: true },
    mode: "onTouched",
  });

  // useWatch rather than useForm's watch(): watch() returns a subscription
  // function the React Compiler cannot memoize safely, so it bails out of
  // optimising this whole component (react-hooks/incompatible-library).
  // useWatch is react-hook-form's hook form of the same read and subscribes
  // through `control`, which the compiler handles.
  const name = useWatch({ control, name: "name" });

  const onSubmit: SubmitHandler<ApplyFormData> = async (data) => {
    setSubmitStatus({ state: "submitting" });
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          visit: "no",
          consent: true,
          website: honeypotRef.current?.value ?? "",
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        id?: number;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };
      if (!res.ok || !json.ok) {
        if (json.fieldErrors) {
          for (const [field, msgs] of Object.entries(json.fieldErrors)) {
            if (msgs && msgs.length > 0) {
              setError(field as keyof ApplyFormData, { message: msgs[0] });
            }
          }
        }
        setSubmitStatus({
          state: "error",
          message: hi ? SUBMIT_FAILED_HI : json.error ?? "Submission failed. Please try again.",
        });
        return;
      }
      const ref = json.id
        ? `BIPE-${String(json.id).padStart(6, "0")}`
        : "BIPE-PENDING";
      track("apply_submit", { branch: data.branch, ref });
      // Meta Lead — Pixel + CAPI, deduped via shared event_id. PII passed
      // for match quality (DPDP/consent posture owner-deferred).
      void trackMetaEvent("Lead", {
        email: data.email,
        phone: data.phone,
        custom: { form: "apply" },
      });
      setSubmitStatus({ state: "success", ref });
    } catch {
      setSubmitStatus({
        state: "error",
        message: hi ? NETWORK_ERROR_HI : "Network error. Try again or WhatsApp us.",
      });
    }
  };

  const fieldError = (k: keyof ApplyFormData): string | undefined => {
    const e = errors[k as keyof typeof errors];
    if (!e?.message) return undefined;
    return hi ? toHindiMessage(String(e.message)) : String(e.message);
  };

  const REQUIRED: ReadonlySet<keyof ApplyFormData> = new Set([
    "name", "phone", "branch",
  ] as const);

  const fieldProps = (k: keyof ApplyFormData) => {
    const id = String(k);
    const err = !!fieldError(k);
    return {
      id,
      "aria-required": REQUIRED.has(k) || undefined,
      "aria-invalid": err || undefined,
      "aria-describedby": err ? `${id}-err` : undefined,
    } as const;
  };

  // ============ SUCCESS STATE ============
  if (submitStatus.state === "success") {
    return (
      <section className="section" style={{ position: "relative", overflow: "hidden" }}>
        <div aria-hidden="true" style={{
          position: "absolute", inset: 0, opacity: 0.05,
          backgroundImage: "linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px)",
          backgroundSize: "64px 64px", pointerEvents: "none",
        }} />
        <div aria-hidden="true" style={{
          position: "absolute", left: "50%", top: "20%", transform: "translateX(-50%)",
          width: 520, height: 520, borderRadius: "50%",
          background: "color-mix(in oklab, var(--brand) 22%, transparent)",
          filter: "blur(140px)", pointerEvents: "none",
        }} />
        <div className="container" style={{ position: "relative", maxWidth: 720, textAlign: "center", padding: "60px 24px" }}>
          <div style={{
            width: 92, height: 92, borderRadius: 999,
            background: "var(--brand)", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto", fontSize: 42, fontWeight: 600,
            boxShadow: "0 24px 60px -16px color-mix(in oklab, var(--brand) 50%, transparent)",
          }}>
            ✓
          </div>
          <div className="eyebrow" style={{ marginTop: 28, color: "var(--brand)" }}>{t("Enquiry received", "पूछताछ मिल गई")}</div>
          {hi ? (
            <h2 className="bipe-h1" style={{ marginTop: 14 }}>
              धन्यवाद,{" "}
              <span style={{ color: "var(--brand)" }}>{(name?.split(" ")[0]) || "मित्र"}!</span>
            </h2>
          ) : (
            <h2 className="bipe-h1" style={{ marginTop: 14 }}>
              Got it,{" "}
              <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>
                {(name?.split(" ")[0]) || "friend"}.
              </span>
            </h2>
          )}
          <p className="lead" style={{ marginTop: 18, margin: "18px auto 0", maxWidth: "52ch" }}>
            {t("Reference", "रेफ़रेंस")}{" "}
            <b style={{ color: "var(--brand)", fontFamily: "var(--font-mono)" }}>
              {submitStatus.ref}
            </b>
            {t(". Our admissions cell will call within 24 hours.", "। हमारी एडमिशन टीम 24 घंटे के भीतर आपको कॉल करेगी।")}
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 36, flexWrap: "wrap" }}>
            <a href={DATA.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-lg">
              <WhatsAppIcon /> {t("Continue on WhatsApp", "WhatsApp पर बात जारी रखें")}
            </a>
            <Link href={hi ? "/hi" : "/"} className="btn btn-ghost btn-lg">{t("Back to home", "होम पेज पर जाएँ")}</Link>
          </div>
        </div>
      </section>
    );
  }

  // ============ FORM ============
  return (
    <section id="apply-form" className="section" style={{ position: "relative", overflow: "hidden", paddingTop: 32, scrollMarginTop: 80 }}>
      <div className="container" style={{ maxWidth: 820 }}>
        {/* False positive via react-hook-form. The rule sees a function that reads
            a ref (onSubmit reads the honeypot's current value) being passed to
            handleSubmit() during render, and cannot tell that handleSubmit RETURNS
            a submit handler rather than calling it. onSubmit runs only on form
            submission, never during render, so the stale-render hazard the rule
            guards against cannot occur here. Surfaced once useWatch let the
            compiler start optimising this component at all. */}
        {/* eslint-disable-next-line react-hooks/refs */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Honeypot ref={honeypotRef} />
          <div style={{
            position: "relative", overflow: "hidden",
            borderRadius: 24,
            border: "1px solid var(--line)",
            background: "var(--white)",
            padding: "44px 44px",
            boxShadow: "0 24px 60px -28px color-mix(in oklab, var(--brand) 22%, transparent)",
          }}>
            <div aria-hidden="true" style={{
              position: "absolute", right: -120, top: -120, width: 320, height: 320, borderRadius: "50%",
              background: "color-mix(in oklab, var(--brand) 18%, transparent)",
              filter: "blur(110px)", pointerEvents: "none",
            }} />
            <div aria-hidden="true" style={{
              position: "absolute", left: -120, bottom: -120, width: 280, height: 280, borderRadius: "50%",
              background: "color-mix(in oklab, var(--accent) 28%, transparent)",
              filter: "blur(110px)", pointerEvents: "none",
            }} />

            <div style={{ position: "relative" }}>
              <div className="eyebrow" style={{ color: "var(--brand)" }}>{t(`Enquiry form · Session ${OPEN_SESSION}`, `पूछताछ फ़ॉर्म · सत्र ${OPEN_SESSION}`)}</div>
              <h2 className="bipe-h2" style={{ marginTop: 8, fontSize: 32 }}>
                {t("Register interest in under a minute", "एक मिनट में अपनी जानकारी भेजें")}
                {hi ? "।" : <span className="serif" style={{ color: "var(--brand)", fontStyle: "italic", fontWeight: 400 }}>.</span>}
              </h2>
              <p className="muted" style={{ marginTop: 8, fontSize: 14, maxWidth: "56ch" }}>
                {t(
                  `Fill in the basics for session ${OPEN_SESSION} — our admissions team will call within 24 hours to guide you on ${ENTRANCE_EXAM} and the branches. Session ${CLOSED_SESSION} is closed.`,
                  `सत्र ${OPEN_SESSION} के लिए ज़रूरी जानकारी भरें — हमारी एडमिशन टीम 24 घंटे के भीतर कॉल करके ${ENTRANCE_EXAM} और ब्रांच के बारे में मार्गदर्शन करेगी। सत्र ${CLOSED_SESSION} बंद है।`,
                )}
              </p>

              <div className="grid" style={{ gap: 18, marginTop: 28 }}>
                <div className="grid bipe-form-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <div className={"field " + (fieldError("name") ? "field-error" : "")}>
                    <label htmlFor="name">
                      {hi ? "पूरा नाम" : <>Full name<span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· पूरा नाम</span></>}
                    </label>
                    <input
                      {...fieldProps("name")}
                      placeholder={t("e.g. Aarav Yadav", "जैसे: आरव यादव")}
                      autoComplete="name"
                      {...register("name")}
                    />
                    {fieldError("name") && <span id="name-err" role="alert" className="error-msg">{fieldError("name")}</span>}
                  </div>
                  <div className={"field " + (fieldError("phone") ? "field-error" : "")}>
                    <label htmlFor="phone">
                      {hi ? "मोबाइल नंबर" : <>Mobile number<span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· मोबाइल नंबर</span></>}
                    </label>
                    <input
                      {...fieldProps("phone")}
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      placeholder="98XXXXXXXX"
                      {...register("phone", {
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
                        },
                      })}
                    />
                    {fieldError("phone") && <span id="phone-err" role="alert" className="error-msg">{fieldError("phone")}</span>}
                  </div>
                </div>

                <div className={"field " + (fieldError("email") ? "field-error" : "")}>
                  <label htmlFor="email">
                    {hi ? <>ईमेल <span style={{ color: "var(--ink-3)" }}>(वैकल्पिक)</span></> : <>Email <span style={{ color: "var(--ink-3)" }}>(optional)</span><span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· ईमेल</span></>}
                  </label>
                  <input
                    {...fieldProps("email")}
                    type="email"
                    autoComplete="email"
                    placeholder="you@email.com"
                    {...register("email")}
                  />
                  {fieldError("email") && <span id="email-err" role="alert" className="error-msg">{fieldError("email")}</span>}
                </div>

                <div className="grid bipe-form-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <div className={"field " + (fieldError("branch") ? "field-error" : "")}>
                    <label htmlFor="branch">
                      {hi ? "कोर्स में रुचि" : <>Course interest<span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· कोर्स</span></>}
                    </label>
                    <Controller
                      control={control}
                      name="branch"
                      render={({ field }) => (
                        <FormSelect
                          id="branch"
                          value={field.value || ""}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          invalid={!!fieldError("branch")}
                          required
                          describedBy={fieldError("branch") ? "branch-err" : undefined}
                          placeholder={t("Choose a course…", "कोर्स चुनें…")}
                          options={BRANCH_OPTIONS.map((b) => ({ value: b, label: hi ? BRANCH_LABEL_HI[b] ?? b : b }))}
                        />
                      )}
                    />
                    {fieldError("branch") && <span id="branch-err" role="alert" className="error-msg">{fieldError("branch")}</span>}
                  </div>
                  <div className={"field " + (fieldError("category") ? "field-error" : "")}>
                    <label htmlFor="category">
                      {hi ? <>कैटेगरी <span style={{ color: "var(--ink-3)" }}>(वैकल्पिक)</span></> : <>Category <span style={{ color: "var(--ink-3)" }}>(optional)</span><span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· कैटेगरी</span></>}
                    </label>
                    <Controller
                      control={control}
                      name="category"
                      render={({ field }) => (
                        <FormSelect
                          id="category"
                          value={field.value || ""}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          placeholder={t("Select category (or skip)", "कैटेगरी चुनें (या छोड़ दें)")}
                          options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: hi ? CATEGORY_LABEL_HI[c] ?? c : c }))}
                        />
                      )}
                    />
                    {fieldError("category") && <span id="category-err" role="alert" className="error-msg">{fieldError("category")}</span>}
                    <span className="muted" style={{ fontSize: 11.5, marginTop: 4, display: "block" }}>
                      {t("Only for fee & scholarship guidance — skip if unsure.", "सिर्फ़ फ़ीस और स्कॉलरशिप की सही जानकारी देने के लिए — पक्का न हो तो छोड़ दें।")}
                    </span>
                  </div>
                </div>

                {/* Hidden — kept for backend compatibility, not collected here */}
                <input type="hidden" {...register("board")} />
                <input type="hidden" {...register("marks")} />

                <div className={"field " + (fieldError("notes") ? "field-error" : "")}>
                  <label htmlFor="notes">
                    {hi ? <>कुछ और बताना चाहें? <span style={{ color: "var(--ink-3)" }}>(वैकल्पिक)</span></> : <>Anything else we should know? <span style={{ color: "var(--ink-3)" }}>(optional)</span><span lang="hi" style={{ fontWeight: 400, marginLeft: 6, color: "var(--ink-3)", fontSize: 12 }}>· अतिरिक्त जानकारी</span></>}
                  </label>
                  <textarea
                    {...fieldProps("notes")}
                    rows={3}
                    placeholder={t("Questions, scholarship eligibility, hostel preference, anything…", "आपके सवाल, स्कॉलरशिप, हॉस्टल की ज़रूरत — कुछ भी…")}
                    {...register("notes")}
                  />
                  {fieldError("notes") && <span id="notes-err" role="alert" className="error-msg">{fieldError("notes")}</span>}
                </div>
              </div>

              {submitStatus.state === "error" && (
                <div
                  role="alert"
                  style={{
                    marginTop: 18,
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: "color-mix(in oklab, var(--danger) 12%, var(--paper))",
                    border: "1px solid color-mix(in oklab, var(--danger) 30%, transparent)",
                    color: "var(--danger)",
                    fontSize: 14,
                  }}
                >
                  {submitStatus.message}
                </div>
              )}

              <div style={{ marginTop: 32, paddingTop: 22, borderTop: "1px solid var(--line)" }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={isSubmitting}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {isSubmitting ? t("Sending…", "भेजा जा रहा है…") : <>{t("Send my details", "मेरी जानकारी भेजें")} <ArrowIcon /></>}
                </button>
              </div>
            </div>
          </div>

          <p className="muted" style={{ marginTop: 18, fontSize: 12, textAlign: "center" }}>
            {t(
              `By submitting, you agree to be contacted by BIPE Admissions about admission to the next session, ${OPEN_SESSION}. We don't share your details.`,
              `फ़ॉर्म भेजकर आप सहमति देते हैं कि BIPE की एडमिशन टीम अगले सत्र ${OPEN_SESSION} में प्रवेश के बारे में आपसे संपर्क कर सकती है। हम आपकी जानकारी किसी और को नहीं देते।`,
            )}
          </p>
        </form>
      </div>
    </section>
  );
}
