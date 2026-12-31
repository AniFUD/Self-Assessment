"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { DropdownField } from "@/components/ui/dropdown-field";
import { FileUploadField } from "@/components/ui/file-upload-field";
import { InputField } from "@/components/ui/input-field";
import { formatKobo, nairaToKobo, percentOfKobo } from "@/lib/money";
import { TRANSITION_STANDARD } from "@/lib/motion";
import { NTAA_2026_CONSTANTS } from "../lib/ntaa-2026-engine";
import type { AccommodationFormState } from "../types";

const OWNERSHIP_OPTIONS = [
  { value: "Landlord", label: "Landlord" },
  { value: "Tenant", label: "Tenant" },
  { value: "Owner-Occupied", label: "Owner-Occupied" },
] as const;

export interface AccommodationStepProps {
  value: AccommodationFormState;
  onChange: (next: AccommodationFormState) => void;
  rentReliefKobo: number;
  rentReliefQualified: boolean;
  onSave: () => void;
}

export function AccommodationStep({
  value,
  onChange,
  rentReliefKobo,
  rentReliefQualified,
  onSave,
}: AccommodationStepProps) {
  const [validationNotice, setValidationNotice] = React.useState<string | null>(null);

  const update = (patch: Partial<AccommodationFormState>) => {
    onChange({ ...value, ...patch });
  };

  const handleDeclaredRentChange = (nextRent: string) => {
    // Editing declared rent after validation invalidates prior receipt validation per NTAA 2025 spec
    setValidationNotice(
      value.rentReceiptValidated
        ? "Declared annual rent changed — re-validate receipt to qualify for Rent Relief."
        : null,
    );
    update({ declaredAnnualRent: nextRent, rentReceiptValidated: false });
  };

  const handleReceiptAmountChange = (nextAmount: string) => {
    setValidationNotice(null);
    update({ rentReceiptAmount: nextAmount, rentReceiptValidated: false });
  };

  const handleValidateReceipt = () => {
    const declaredKobo = nairaToKobo(value.declaredAnnualRent);
    const receiptKobo = nairaToKobo(value.rentReceiptAmount);

    if (!value.rentReceiptFileName) {
      setValidationNotice("Upload a valid PDF rent receipt before validating.");
      update({ rentReceiptValidated: false });
      return;
    }
    if (declaredKobo <= 0 || receiptKobo <= 0) {
      setValidationNotice("Enter positive values for both Declared Annual Rent and Receipt Amount.");
      update({ rentReceiptValidated: false });
      return;
    }
    if (declaredKobo !== receiptKobo) {
      setValidationNotice(
        `Receipt amount (₦ ${formatKobo(receiptKobo)}) does not tally with Declared Annual Rent (₦ ${formatKobo(declaredKobo)}). Rent Relief remains ₦ 0.00.`,
      );
      update({ rentReceiptValidated: false });
      return;
    }

    const preview = Math.min(
      percentOfKobo(declaredKobo, NTAA_2026_CONSTANTS.rentReliefRatePercent),
      NTAA_2026_CONSTANTS.rentReliefCapKobo,
    );
    setValidationNotice(
      `Receipt validated and tallied. Qualifying post-tax Rent Relief: ₦ ${formatKobo(preview)} (applied once after tax).`,
    );
    update({ rentReceiptValidated: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave();
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between overflow-hidden bg-surface">
      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div
          data-form-scroll="true"
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4"
        >
        <h2 className="text-[16px] font-medium leading-6 text-neutral-900">
          Mandatory Disclosure of Accommodation
        </h2>

        <InputField
          id="acc-address"
          label="Address"
          required
          value={value.address}
          onChange={(e) => update({ address: e.target.value })}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <InputField
            id="acc-type"
            label="Accommodation Type"
            required
            value={value.accommodationType}
            onChange={(e) => update({ accommodationType: e.target.value })}
          />
          <DropdownField
            id="acc-ownership"
            label="Ownership Type"
            required
            value={value.ownershipType}
            options={OWNERSHIP_OPTIONS}
            onChange={(val) =>
              update({
                ownershipType: val as AccommodationFormState["ownershipType"],
                rentReceiptValidated: val === "Tenant" ? value.rentReceiptValidated : false,
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <InputField
            id="acc-owner-name"
            label="Owner Name"
            required
            value={value.ownerName}
            onChange={(e) => update({ ownerName: e.target.value })}
            className="[&_input]:bg-surface-subtle [&_input]:px-2 [&_input]:pt-1"
          />
          <InputField
            id="acc-owner-payer-id"
            label="Owner Payer ID"
            required
            value={value.ownerPayerId}
            onChange={(e) => update({ ownerPayerId: e.target.value })}
            className="[&_input]:bg-surface-subtle [&_input]:px-2 [&_input]:pt-1"
          />
        </div>

        <InputField
          id="acc-owner-address"
          label="Owner Address"
          required
          value={value.ownerAddress}
          onChange={(e) => update({ ownerAddress: e.target.value })}
          className="[&_input]:bg-surface-subtle [&_input]:px-2 [&_input]:pt-1"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="relative">
            <InputField
              id="acc-date-started"
              label="Date Started"
              required
              value={value.dateStarted}
              onChange={(e) => update({ dateStarted: e.target.value })}
              placeholder="DD-MM-YYYY"
            />
            <Image
              src="/assets/figma/9366ee57147eb8fb.svg"
              alt=""
              aria-hidden="true"
              width={16}
              height={16}
              unoptimized
              className="pointer-events-none absolute bottom-2.5 right-0 h-4 w-4"
            />
          </div>
          <div className="relative">
            <InputField
              id="acc-date-ended"
              label="Date Ended"
              required
              value={value.dateEnded}
              onChange={(e) => update({ dateEnded: e.target.value })}
              placeholder="DD-MM-YYYY"
            />
            <Image
              src="/assets/figma/9366ee57147eb8fb.svg"
              alt=""
              aria-hidden="true"
              width={16}
              height={16}
              unoptimized
              className="pointer-events-none absolute bottom-2.5 right-0 h-4 w-4"
            />
          </div>
        </div>

        {/* NTAA 2025 / NTA 2025 Validated Post-Tax Rent Relief (Tenant Only) */}
        {value.ownershipType === "Tenant" ? (
          <motion.section
            aria-labelledby="rent-relief-heading"
            initial={{ y: 8 }}
            animate={{ y: 0 }}
            transition={TRANSITION_STANDARD}
            className="flex flex-col gap-4 rounded-[4px] border border-border-subtle bg-surface-canvas p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="rent-relief-heading"
                className="text-[14px] font-medium leading-5 text-neutral-900"
              >
                2026 Rent Relief (Post-Tax Credit — 20% capped at ₦500,000.00)
              </h3>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                  rentReliefQualified
                    ? "bg-brand-100 text-brand-900"
                    : "bg-surface-muted text-neutral-700"
                }`}
              >
                {rentReliefQualified
                  ? `Validated: ₦ ${formatKobo(rentReliefKobo)}`
                  : "Pending Validation (₦ 0.00)"}
              </span>
            </div>

            <p className="text-[12px] leading-[18px] text-neutral-600">
              Applied strictly after tax computation (never deducted from Gross Income). Qualifies
              only when an authentic PDF rent receipt is uploaded and its amount tallies with
              Declared Annual Rent.
            </p>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <InputField
                id="acc-declared-rent"
                label="Declared Annual Rent"
                currencyUnit="₦"
                inputMode="decimal"
                value={value.declaredAnnualRent}
                onChange={(e) => handleDeclaredRentChange(e.target.value)}
                placeholder="0.00"
              />
              <InputField
                id="acc-receipt-amount"
                label="Rent Receipt Amount"
                currencyUnit="₦"
                inputMode="decimal"
                value={value.rentReceiptAmount}
                onChange={(e) => handleReceiptAmountChange(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
              <FileUploadField
                id="acc-rent-receipt-upload"
                label="Upload Authentic Rent Receipt"
                fileName={value.rentReceiptFileName}
                onFileAccepted={(fileName) => {
                  setValidationNotice(null);
                  update({ rentReceiptFileName: fileName, rentReceiptValidated: false });
                }}
              />
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={handleValidateReceipt}>
                  VALIDATE RENT RECEIPT
                </Button>
              </div>
            </div>

            {validationNotice ? (
              <motion.p
                role="status"
                aria-live="polite"
                initial={{ y: 4 }}
                animate={{ y: 0 }}
                transition={TRANSITION_STANDARD}
                className={`text-[12px] leading-[18px] font-medium ${
                  rentReliefQualified ? "text-brand-900" : "text-error-strong"
                }`}
              >
                {validationNotice}
              </motion.p>
            ) : null}
          </motion.section>
        ) : null}

        </div>

        <div
          data-form-actions="true"
          className="flex shrink-0 items-center justify-end border-t border-border-subtle bg-surface px-4 py-3"
        >
          <Button type="submit" variant="primary" size="sm">
            SAVE ACCOMMODATION DISCLOSURE
          </Button>
        </div>
      </form>

      <footer className="flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
        <p className="text-[14px] font-normal leading-5 text-neutral-600">
          © eTax 2025. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
