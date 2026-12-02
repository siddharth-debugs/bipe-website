"use client";

import { useEffect, useRef, useState } from "react";
import { FormSelect } from "@/components/ui/FormSelect";
import { SUCCESS_SEASON_NOTE } from "@/lib/admissionSeason";
import {
  WhatsAppForm,
  type WhatsAppFormRenderProps,
} from "@/components/forms/WhatsAppForm";

/**
 * Site-wide prospectus popup. Captures name + phone + branch interest
 * and persists the lead via /api/submit?formType=enquiry so it lands
 * in the admin Inbox. Submission-only — it does NOT redirect to
 * WhatsApp (per owner, Jun 2026); the floating WhatsApp FAB already
 * offers chat for visitors who prefer it.
 *
 * WHEN it appears (engagement trigger, route gate, frequency cap) is decided
 * by components/shell/InquiryPopup.tsx, which mounts this component only at
 * the moment it opens — so this file's chunk (the form, Radix Select) is
 * never downloaded on page views where the popup doesn't show (Dec 2026).
 * Mounted = open; `onClose` unmounts it, `onLead` tells the trigger a lead
 * was left so it stays shut for the rest of the view.
 *
 * Renders as a dismissible bottom-sheet on mobile (.inq-sheet), not a
 * full-screen takeover.
 *
 * 28 May 2026 — submission logic factored out to the shared
 * <WhatsAppForm /> component + lib/whatsappHandoff utility module
 * per user direction "there should be only 2-3 format for form like
 * one for enquiry one for apply and one whatsapp format". This
 * surface keeps its modal-card visual chrome (.inq-* CSS classes),
 * but the persist + analytics + WhatsApp-handoff orchestration now
 * lives in the shared module.
 */
export function InquiryModal({
  onClose,
  onLead,
}: {
  /** Close (unmount) the popup and keep it shut for the rest of the view. */
  onClose: () => void;
  /** A lead was submitted — the trigger stays shut for the rest of the view. */
  onLead: () => void;
}) {
  const [successName, setSuccessName] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const close = onClose;

  // ─── Close on Escape ────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="inq-backdrop inq-sheet"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inq-title"
        className="inq-card inq-sheet-card"
      >
        <button
          type="button"
          aria-label="Close enquiry popup"
          onClick={close}
          className="inq-close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="inq-head">
          <div className="inq-eyebrow">Enquiries Open · 2027-28</div>
          <h2 id="inq-title" className="inq-title">
            Have an admissions question?
          </h2>
          <p className="inq-sub">
            Ask about session 2027-28 — branches, fees, JEECUP 2027, cut-offs &amp; campus. Leave your number and our admissions team calls you back. (Session 2026-27 is closed.)
          </p>
        </div>

        {successName ? (
          <div className="inq-success">
            <div className="inq-success-badge" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3>Thank you, {successName}!</h3>
            <p>Our admissions team will call you back shortly. {SUCCESS_SEASON_NOTE}</p>
          </div>
        ) : (
          <WhatsAppForm
            source="inquiry-modal"
            persist
            requirePhone
            gtagEvent="enquiry_submit"
            // Submission-only: save the lead to the Inbox, DON'T open
            // WhatsApp (the floating FAB already offers chat). Owner, Jun 2026.
            openOnSuccess={false}
            onSuccess={({ name }) => {
              setSuccessName(name.split(" ")[0]);
              onLead();
              // They're a lead now — suppress the popup for 90 days (#2,
              // read by InquiryPopup).
              try {
                localStorage.setItem("bipe_inq_lead", String(Date.now()));
              } catch {
                /* ignore */
              }
              // Give the success state a beat to read, then close.
              window.setTimeout(onClose, 1600);
            }}
            renderFields={({
              name,
              phone,
              branch,
              setName,
              setPhone,
              setBranch,
              status,
              errorMsg,
              branchOptions,
            }: WhatsAppFormRenderProps) => (
              <div className="inq-form">
                <label className="inq-field">
                  <span>Your name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    required
                    autoComplete="name"
                    maxLength={100}
                  />
                </label>

                <label className="inq-field">
                  <span>Mobile number *</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit number"
                    required
                    pattern="[6-9][0-9]{9}"
                    autoComplete="tel"
                  />
                </label>

                <div className="inq-field">
                  <span>
                    <label htmlFor="inq-branch">Branch of interest</label>
                  </span>
                  <FormSelect
                    id="inq-branch"
                    // Radix Select can't take "" as a value, so use a sentinel
                    // for "no branch picked" and translate back to "" on save.
                    value={branch || "__none"}
                    onValueChange={(v) => setBranch(v === "__none" ? "" : v)}
                    placeholder="Select a branch (optional)"
                    options={[
                      { value: "__none", label: "Select a branch (optional)" },
                      ...branchOptions.map((b) => ({ value: b, label: b })),
                    ]}
                  />
                </div>

                {status === "error" && errorMsg && (
                  <div className="inq-error" role="alert">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="inq-submit"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? (
                    <>
                      <span className="inq-spinner" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Request a callback
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>

                <div className="inq-direct">
                  Or call admissions:{" "}
                  <a href="tel:+919415202879">+91 94152 02879</a>
                </div>
              </div>
            )}
          />
        )}
      </div>
    </div>
  );
}
