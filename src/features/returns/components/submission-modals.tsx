"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { LoadingOverlay } from "@/components/ui/loading-overlay";
import { formatSignedNairaKobo } from "@/lib/money";
import { TRANSITION_FAST, TRANSITION_STANDARD } from "@/lib/motion";
import type { Ntaa2026TaxResult } from "../lib/ntaa-2026-engine";
import type { SubmissionOverlayState } from "../types";

export interface SubmissionModalsProps {
  state: SubmissionOverlayState;
  taxResult: Ntaa2026TaxResult;
  onClose: () => void;
  onSaveProgress: () => void;
  onContinueFiling: () => void;
  onRequestSubmitConfirm: () => void;
  onConfirmFinalSubmit: () => void;
}

export function SubmissionModals({
  state,
  taxResult,
  onClose,
  onSaveProgress,
  onContinueFiling,
  onRequestSubmitConfirm,
  onConfirmFinalSubmit,
}: SubmissionModalsProps) {
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const [attested, setAttested] = React.useState(false);

  const handleClose = React.useCallback(() => {
    setAttested(false);
    onClose();
  }, [onClose]);

  const handleContinue = () => {
    setAttested(false);
    onContinueFiling();
  };

  const handleSave = () => {
    setAttested(false);
    onSaveProgress();
  };

  const handleRequestConfirm = () => {
    setAttested(false);
    onRequestSubmitConfirm();
  };

  const handleConfirm = () => {
    setAttested(false);
    onConfirmFinalSubmit();
  };

  React.useEffect(() => {
    if (state !== "save-or-submit" && state !== "confirm-submit") return;
    dialogRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [state, handleClose]);

  const isDialogOpen = state === "save-or-submit" || state === "confirm-submit";
  const isConfirm = state === "confirm-submit";
  const heading = isConfirm ? "Submit returns" : "Continue filing";
  const body = isConfirm
    ? "Are you sure you want to submit returns? If you submit this returns, you may NOT be allowed to make changes later."
    : "Would you like to save your progress, submit or continue filing?";

  const employmentEvidenceMissing =
    taxResult.employmentEvidenceStatus === "EVIDENCE_REQUIRED";
  const canConfirmSubmit = attested && !employmentEvidenceMissing;

  return (
    <>
      <LoadingOverlay open={state === "processing"} />
      <AnimatePresence initial={false}>
        {isDialogOpen ? (
          <motion.div
            key="submission-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={TRANSITION_FAST}
            className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="submission-modal-title"
              tabIndex={-1}
              key={state}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={TRANSITION_STANDARD}
              className={`flex w-full ${
                isConfirm ? "max-w-[440px]" : "max-w-[360px]"
              } flex-col overflow-hidden rounded-[8px] bg-surface outline-none`}
            >
        <div className="flex flex-col items-center px-4 pt-4">
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={handleClose}
              aria-label={`Close ${heading}`}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[4px] hover:bg-surface-subtle"
            >
              <Image
                src="/assets/figma/a5f3f6ac66586ee6.svg"
                alt=""
                aria-hidden="true"
                width={20}
                height={20}
                unoptimized
                className="h-5 w-5"
              />
            </button>
          </div>

          <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-full bg-warning-subtle">
            <Image
              src="/assets/figma/ae1853da2d223203.svg"
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              unoptimized
              className="h-6 w-6"
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 px-6 py-4 text-center">
          <h2
            id="submission-modal-title"
            className="text-[18px] font-medium leading-7 text-neutral-950"
          >
            {heading}
          </h2>
          <p className="text-[14px] font-normal leading-5 text-neutral-600">{body}</p>

          {isConfirm ? (
            <div className="mt-1 flex w-full flex-col gap-3 text-left">
              <div className="rounded-[4px] border border-border-subtle bg-surface-canvas p-3 text-[12px] leading-[18px] text-neutral-700">
                <div className="mb-1 flex justify-between">
                  <span>Tax Charge</span>
                  <span className="font-medium text-neutral-900 tabular-nums">
                    {formatSignedNairaKobo(taxResult.taxChargeKobo)}
                  </span>
                </div>
                {taxResult.deemedEmploymentTaxKobo > 0 ? (
                  <div className="mb-1 flex justify-between text-brand-800">
                    <span>Less: Deemed Employment Tax (PAYE)</span>
                    <span className="font-medium tabular-nums">
                      {formatSignedNairaKobo(-taxResult.deemedEmploymentTaxKobo)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>Tax Due</span>
                  <span className="font-medium text-neutral-950 tabular-nums">
                    {formatSignedNairaKobo(taxResult.taxDueKobo)}
                  </span>
                </div>
                {taxResult.potentialCreditKobo > 0 ? (
                  <div className="mt-1 flex justify-between text-brand-800">
                    <span>Potential Credit (Subject to Audit/Set-Off)</span>
                    <span className="font-medium tabular-nums">
                      {formatSignedNairaKobo(taxResult.potentialCreditKobo)}
                    </span>
                  </div>
                ) : null}
                {taxResult.lateFilingPenaltyKobo > 0 ? (
                  <div className="mt-1 flex justify-between text-error-strong">
                    <span>Filing Penalty (§101, {taxResult.monthsLate}m late)</span>
                    <span className="font-medium tabular-nums">
                      {formatSignedNairaKobo(taxResult.lateFilingPenaltyKobo)}
                    </span>
                  </div>
                ) : null}
                {taxResult.latePaymentPenaltyKobo > 0 ? (
                  <div className="mt-1 flex justify-between text-error-strong">
                    <span>Payment Penalty (10%, §65)</span>
                    <span className="font-medium tabular-nums">
                      {formatSignedNairaKobo(taxResult.latePaymentPenaltyKobo)}
                    </span>
                  </div>
                ) : null}
                {taxResult.interestStatus === "INTEREST_POLICY_REQUIRED" ? (
                  <div className="mt-1 flex justify-between text-error-strong">
                    <span>Statutory Interest (§65)</span>
                    <span className="font-medium">Policy Required</span>
                  </div>
                ) : null}
              </div>

              {employmentEvidenceMissing ? (
                <p role="alert" className="text-[12px] font-medium text-error-strong">
                  Employer Name and Payslip Upload are required for Employment Income before
                  submitting (EVIDENCE_REQUIRED).
                </p>
              ) : null}

              <label className="flex cursor-pointer items-start gap-2 rounded-[4px] border border-border-subtle p-2.5 text-[12px] leading-[18px] text-neutral-700">
                <input
                  type="checkbox"
                  checked={attested}
                  onChange={(e) => setAttested(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand-800"
                />
                <span>
                  I declare that all information in this self-assessment return is true and
                  complete. I understand that under <strong>Section 124, NTAA 2025</strong>, a
                  false declaration carries an administrative penalty of ₦1,000,000.00 (or on
                  conviction, ₦1,000,000.00 fine, up to 3 years imprisonment, or both) plus any
                  tax undercharged or wrongfully refunded.
                </span>
              </label>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleSave}
            className="mt-1 cursor-pointer text-[14px] font-medium text-brand-800 hover:text-brand-900 hover:underline"
          >
            Save progress
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 pb-4 pt-2">
          {isConfirm ? (
            <>
              <Button variant="outline" size="md" onClick={handleContinue}>
                CONTINUE FILING
              </Button>
              <Button
                variant="primary"
                size="md"
                disabled={!canConfirmSubmit}
                onClick={handleConfirm}
              >
                YES, SUBMIT
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="md" onClick={handleRequestConfirm}>
                SUBMIT RETURNS
              </Button>
              <Button variant="primary" size="md" onClick={handleContinue}>
                CONTINUE FILING
              </Button>
            </>
          )}
        </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
