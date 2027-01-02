"use client";

import * as React from "react";
import { AccordionSection } from "@/components/ui/accordion-section";
import { Button } from "@/components/ui/button";
import { FileUploadField } from "@/components/ui/file-upload-field";
import { InputField } from "@/components/ui/input-field";
import { formatKobo } from "@/lib/money";
import type { ReliefsFormState } from "../types";

type ReliefSectionId =
  | "life-assurance"
  | "nhis"
  | "nps"
  | "nhf"
  | "owner-occupied"
  | "other-statutory";

export interface ReliefsStepProps {
  value: ReliefsFormState;
  onChange: (next: ReliefsFormState) => void;
  rentReliefQualified: boolean;
  rentReliefKobo: number;
  onGoToAccommodation: () => void;
  onSubmitReturns: () => void;
}

export function ReliefsStep({
  value,
  onChange,
  rentReliefQualified,
  rentReliefKobo,
  onGoToAccommodation,
  onSubmitReturns,
}: ReliefsStepProps) {
  const [expanded, setExpanded] = React.useState<Record<ReliefSectionId, boolean>>({
    "life-assurance": true,
    nhis: false,
    nps: false,
    nhf: false,
    "owner-occupied": false,
    "other-statutory": false,
  });

  const update = (patch: Partial<ReliefsFormState>) => onChange({ ...value, ...patch });

  const toggle = (id: ReliefSectionId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between overflow-hidden bg-surface">
      <div
        data-form-scroll="true"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
      >
        {/* Read-only Rent Relief cross-reference enforcing single pre-tax cap */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-border-subtle bg-surface-brand-tint px-3 py-2.5 text-[13px] text-neutral-900">
          <span>
            <strong>2026 Rent Relief (Pre-Tax Deduction):</strong>{" "}
            {rentReliefQualified
              ? `₦ ${formatKobo(rentReliefKobo)} validated in Mandatory Accommodation Disclosure (deducted from assessable income before PIT bands).`
              : "Not yet claimed — upload and validate rent evidence under Mandatory Accommodation Disclosure (Tenant)."}
          </span>
          <button
            type="button"
            onClick={onGoToAccommodation}
            className="cursor-pointer font-medium text-brand-800 underline hover:text-brand-900"
          >
            Manage in Accommodation
          </button>
        </div>

        <AccordionSection
          id="relief-life-assurance"
          title="LIFE ASSURANCE"
          expanded={expanded["life-assurance"]}
          onToggle={() => toggle("life-assurance")}
        >
          <p className="text-[14px] font-normal leading-5 text-neutral-600">
            Did you make a contribution to Life Assurance Policy in the year in view? If Yes, add
            below.
          </p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-company-name"
              label="Company name"
              value={value.companyName}
              onChange={(e) => update({ companyName: e.target.value })}
            />
            <InputField
              id="relief-policy-name"
              label="Policy name"
              value={value.policyName}
              onChange={(e) => update({ policyName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-premium"
              label="Premium Payment"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.lifeAssurancePremium}
              onChange={(e) => update({ lifeAssurancePremium: e.target.value })}
            />
            <FileUploadField id="relief-policy-doc-1" label="Upload Policy Document" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FileUploadField id="relief-policy-doc-2" label="Upload Policy Document" />
            <FileUploadField id="relief-policy-doc-3" label="Upload Policy Document" />
          </div>
        </AccordionSection>

        <AccordionSection
          id="relief-nhis"
          title="NATIONAL HEALTH INSURANCE SCHEME (NHIS)"
          expanded={expanded.nhis}
          onToggle={() => toggle("nhis")}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-nhis-amount"
              label="Annual Contribution"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.nhisContribution}
              onChange={(e) => update({ nhisContribution: e.target.value })}
            />
            <FileUploadField id="relief-nhis-doc" label="Upload NHIS Receipt" />
          </div>
        </AccordionSection>

        <AccordionSection
          id="relief-nps"
          title="NATIONAL PENSION SCHEME (NPS)"
          expanded={expanded.nps}
          onToggle={() => toggle("nps")}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-nps-statutory"
              label="NPS Statutory Contribution"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.npsStatutory}
              onChange={(e) => update({ npsStatutory: e.target.value })}
            />
            <InputField
              id="relief-nps-voluntary"
              label="NPS Voluntary Contribution"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.npsVoluntary}
              onChange={(e) => update({ npsVoluntary: e.target.value })}
            />
          </div>
          <FileUploadField id="relief-nps-doc" label="Upload Pension Statement" />
        </AccordionSection>

        <AccordionSection
          id="relief-nhf"
          title="NATIONAL HOUSING FUND (NHF)"
          expanded={expanded.nhf}
          onToggle={() => toggle("nhf")}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-nhf-amount"
              label="Annual Contribution"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.nhfContribution}
              onChange={(e) => update({ nhfContribution: e.target.value })}
            />
            <FileUploadField id="relief-nhf-doc" label="Upload NHF Receipt" />
          </div>
        </AccordionSection>

        <AccordionSection
          id="relief-owner-occupied"
          title="INTEREST ON OWNER-OCCUPIED ACCOMMODATION"
          expanded={expanded["owner-occupied"]}
          onToggle={() => toggle("owner-occupied")}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              id="relief-owner-interest"
              label="Interest Paid"
              currencyUnit="₦"
              numericFormat="decimal"
              inputMode="numeric"
              value={value.ownerOccupiedInterest}
              onChange={(e) => update({ ownerOccupiedInterest: e.target.value })}
            />
            <FileUploadField id="relief-owner-doc" label="Upload Mortgage Statement" />
          </div>
        </AccordionSection>

        <AccordionSection
          id="relief-other-statutory"
          title="OTHER STATUTORY DEDUCTIONS"
          expanded={expanded["other-statutory"]}
          onToggle={() => toggle("other-statutory")}
        >
          <InputField
            id="relief-other-statutory-amount"
            label="Other Statutory Deductions"
            currencyUnit="₦"
            numericFormat="decimal"
            inputMode="numeric"
            value={value.otherStatutoryDeductions}
            onChange={(e) => update({ otherStatutoryDeductions: e.target.value })}
          />
        </AccordionSection>

      </div>

      <div
        data-form-actions="true"
        className="flex shrink-0 items-center justify-end border-t border-border-subtle bg-surface px-4 py-3"
      >
        <Button variant="primary" size="sm" onClick={onSubmitReturns}>
          SUBMIT RETURNS
        </Button>
      </div>

      <footer className="flex w-full shrink-0 items-center justify-center border-t border-border-subtle bg-surface px-4 py-4">
        <p className="text-[14px] font-normal leading-5 text-neutral-600">
          © eTax 2025. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
