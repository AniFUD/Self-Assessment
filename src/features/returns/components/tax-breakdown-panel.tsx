"use client";

import { motion } from "framer-motion";
import { formatKobo } from "@/lib/money";
import { TRANSITION_FAST } from "@/lib/motion";
import type { Ntaa2026TaxResult } from "../lib/ntaa-2026-engine";

export interface TaxBreakdownPanelProps {
  result: Ntaa2026TaxResult;
  isNtaa2026Year: boolean;
}

interface SummaryRow {
  label: string;
  valueKobo?: number;
  textValue?: string;
  highlight?: "credit" | "penalty" | "strong";
  badge?: string;
}

export function TaxBreakdownPanel({ result, isNtaa2026Year }: TaxBreakdownPanelProps) {
  // Card 1: Total Income − Eligible Personal Deductions − Rent Relief = Chargeable Income
  const card1: readonly SummaryRow[] = [
    { label: "Total Income", valueKobo: result.totalIncomeKobo },
    { label: "Other Eligible Deductions", valueKobo: result.otherEligibleDeductionsKobo },
    {
      label: "Validated Rent Relief",
      valueKobo: result.rentReliefKobo,
      badge: result.rentReliefQualified
        ? "Pre-Tax"
        : result.rentEvidenceStatus === "PENDING_REVIEW"
          ? "Pending"
          : undefined,
    },
    { label: "Chargeable Income", valueKobo: result.chargeableIncomeKobo, highlight: "strong" },
  ];

  // Card 2: Tax Charge, Deemed Employment Tax (PAYE) Deduction & Non-PAYE Credits (§4.4 #2)
  const card2: readonly SummaryRow[] = [
    {
      label: "Tax Charge",
      valueKobo: result.taxChargeKobo,
      badge: result.chargeableIncomeKobo > 0 ? `${result.applicableBandRatePercent}% Band` : undefined,
    },
    {
      label: "Less: Deemed Employment Tax (PAYE)",
      valueKobo: result.deemedEmploymentTaxKobo,
      badge: result.deemedEmploymentTaxKobo > 0 ? "Auto" : undefined,
    },
    { label: "Withholding Tax (WHT)", valueKobo: result.whtCreditsKobo },
    { label: "Other Non-PAYE Credits", valueKobo: result.otherRemittancesKobo },
  ];

  // Card 3: Signed Tax Due, Separate Potential Credit & Independent Compliance Charges
  const card3: SummaryRow[] = [
    {
      label: "Tax Due",
      valueKobo: result.taxDueKobo,
      highlight: result.balancePosition === "NEGATIVE_CREDIT" ? "credit" : "strong",
      badge:
        result.balancePosition === "NEGATIVE_CREDIT"
          ? "Credit"
          : result.balancePosition === "NIL_BALANCE" && result.disclosedEmploymentIncomeKobo > 0
            ? "PAYE Deducted"
            : undefined,
    },
  ];

  if (result.potentialCreditKobo > 0) {
    card3.push(
      { label: "Tax Principal Due", valueKobo: result.taxPrincipalDueKobo },
      {
        label: "Potential Credit (Refund/Set-Off)",
        valueKobo: result.potentialCreditKobo,
        highlight: "credit",
      },
    );
  }

  if (
    result.totalStatutoryPenaltiesKobo > 0 ||
    result.interestStatus === "INTEREST_POLICY_REQUIRED"
  ) {
    if (result.lateFilingPenaltyKobo > 0) {
      card3.push({
        label: `Late Filing Penalty (${result.monthsLate}m, §101)`,
        valueKobo: result.lateFilingPenaltyKobo,
        highlight: "penalty",
      });
    }
    if (result.latePaymentPenaltyKobo > 0) {
      card3.push({
        label: "Late Payment Penalty (10%, §65)",
        valueKobo: result.latePaymentPenaltyKobo,
        highlight: "penalty",
      });
    }
    if (result.interestStatus === "INTEREST_POLICY_REQUIRED") {
      card3.push({
        label: "Statutory Interest (§65)",
        textValue: "Policy Required",
        highlight: "penalty",
      });
    } else if (
      result.interestStatus === "CALCULATED" &&
      (result.netStatutoryInterestKobo ?? 0) > 0
    ) {
      card3.push({
        label: "Statutory Interest (§65)",
        valueKobo: result.netStatutoryInterestKobo ?? 0,
        highlight: "penalty",
      });
    }
    card3.push({
      label:
        result.interestStatus === "INTEREST_POLICY_REQUIRED"
          ? "Known Collectible Subtotal"
          : "Total Collectible",
      valueKobo: result.knownCollectibleSubtotalKobo,
      highlight: "strong",
    });
  }

  // Card 4: Declared Income, PAYE-Excluded Employment, & Exempt / Final-Tax Reconciliation (§4.4 #1)
  const excludedCard: SummaryRow[] = [
    {
      label: "Declared Income (Disclosed)",
      valueKobo: result.declaredIncomeKobo,
    },
  ];
  if (result.disclosedEmploymentIncomeKobo > 0) {
    excludedCard.push({
      label: "Employment Income",
      valueKobo: result.disclosedEmploymentIncomeKobo,
      badge:
        result.employmentEvidenceStatus === "EVIDENCE_REQUIRED"
          ? "Evidence Required"
          : result.minimumWageExemptionEligible
            ? "Min. Wage Exempt"
            : "Deemed PAYE",
    });
  }
  excludedCard.push({
    label: "Exempt / Final-Tax Excluded",
    valueKobo: result.totalExemptAndFinalTaxExcludedKobo,
  });

  const cards = [card1, card2, card3] as const;

  return (
    <aside
      aria-label="Returns review"
      className="flex min-h-0 w-full shrink-0 flex-col border-t border-border bg-surface-canvas xl:w-[400px] xl:border-l xl:border-t-0"
    >
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface py-3 pl-3 pr-4">
        <h2 className="text-[12px] font-medium leading-[1.15] tracking-[-0.0084em] text-text-muted uppercase">
          RETURNS REVIEW
        </h2>
        <span className="text-[11px] font-medium text-brand-800">
          {isNtaa2026Year ? "NTAA 2025 (2026)" : `Year ${result.assessmentYear}`}
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Tax breakdown details"
        className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800"
      >
        {!isNtaa2026Year ? (
          <div className="rounded-[4px] border border-border-subtle bg-warning-subtle px-3 py-2 text-[12px] leading-[18px] text-neutral-900">
            The NTAA 2025 / NTA 2025 schedule applies from income year <strong>2026</strong>.
            Select <strong>2026</strong> for live 2026 computation.
          </div>
        ) : null}

        {cards.map((rows, cardIndex) => (
          <div key={cardIndex} className="flex flex-col gap-1.5">
            <dl className="flex w-full flex-col overflow-hidden rounded-[4px] border border-border-subtle bg-surface">
              {rows.map((row, rowIndex) => (
                <div
                  key={row.label}
                  className={`flex min-h-12 items-center justify-between gap-2 px-4 py-2 ${
                    rowIndex < rows.length - 1 ? "border-b border-border-subtle" : ""
                  }`}
                >
                  <dt className="flex flex-wrap items-center gap-1.5 text-[14px] font-normal leading-[1.15] tracking-[-0.0084em] text-neutral-600">
                    <span>{row.textValue ? row.label : `${row.label} (₦)`}</span>
                    {row.badge ? (
                      <span className="inline-flex rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-900">
                        {row.badge}
                      </span>
                    ) : null}
                  </dt>
                  <motion.dd
                    key={`${row.label}-${row.textValue ?? row.valueKobo ?? 0}`}
                    initial={{ y: -2 }}
                    animate={{ y: 0 }}
                    transition={TRANSITION_FAST}
                    className={`text-[14px] font-medium leading-none tracking-[-0.0084em] tabular-nums whitespace-nowrap ${
                      row.highlight === "credit"
                        ? "text-brand-800"
                        : row.highlight === "penalty"
                          ? "text-error-strong"
                          : row.highlight === "strong"
                            ? "text-neutral-950"
                            : "text-neutral-900"
                    }`}
                  >
                    {row.textValue
                      ? isNtaa2026Year
                        ? row.textValue
                        : "—"
                      : isNtaa2026Year
                        ? formatKobo(row.valueKobo ?? 0)
                        : "0.00"}
                  </motion.dd>
                </div>
              ))}
            </dl>
            {cardIndex === 0 && isNtaa2026Year ? (
              <p className="px-1 text-[11px] leading-4 text-neutral-600">
                Income {result.assessmentYear} · Return Year {result.returnAssessmentYear}. CRA
                abolished (₦0.00). Rent relief is deducted before Tax Charge (NTA §30).
              </p>
            ) : null}
          </div>
        ))}

        {/* Separately presented Declared, PAYE-Excluded Employment & Exempt/Final-Tax reconciliation */}
        <div className="flex flex-col gap-1.5">
          <dl className="flex w-full flex-col overflow-hidden rounded-[4px] border border-border-subtle bg-surface">
            {excludedCard.map((row, rowIndex) => (
              <div
                key={row.label}
                className={`flex min-h-12 items-center justify-between gap-2 px-4 py-2 ${
                  rowIndex < excludedCard.length - 1 ? "border-b border-border-subtle" : ""
                }`}
              >
                <dt className="flex flex-wrap items-center gap-1.5 text-[14px] font-normal leading-[1.15] tracking-[-0.0084em] text-neutral-600">
                  <span>{row.label} (₦)</span>
                  {row.badge ? (
                    <span className="inline-flex rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-900">
                      {row.badge}
                    </span>
                  ) : null}
                </dt>
                <dd className="text-[14px] font-medium leading-none tracking-[-0.0084em] text-neutral-900 tabular-nums whitespace-nowrap">
                  {isNtaa2026Year ? formatKobo(row.valueKobo ?? 0) : "0.00"}
                </dd>
              </div>
            ))}
          </dl>
          {isNtaa2026Year ? (
            <p className="px-1 text-[11px] leading-4 text-neutral-600">
              Non-exempt employment income is included in Total Income and its standalone Tax
              Charge is automatically deducted from Tax Charge to arrive at Tax Due (Deemed PAYE).
            </p>
          ) : null}
        </div>

        {/* Tax Charge Band Schedule */}
        {isNtaa2026Year ? (
          <details className="rounded-[4px] border border-border-subtle bg-surface">
            <summary className="cursor-pointer select-none px-4 py-2.5 text-[12px] font-medium text-neutral-700 hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800">
              Tax Charge Band Schedule (NTA §58)
            </summary>
            <dl className="border-t border-border-subtle text-[12px]">
              {result.bands.map((band, idx) => (
                <div
                  key={band.bandNumber}
                  className={`flex items-center justify-between gap-2 px-4 py-2 ${
                    band.isApplicableBand ? "bg-brand-50" : ""
                  } ${idx < result.bands.length - 1 ? "border-b border-border-subtle" : ""}`}
                >
                  <dt className="flex flex-col gap-0.5 text-neutral-600">
                    <span className={band.isApplicableBand ? "font-medium text-brand-900" : ""}>
                      {band.label} ({band.ratePercent}%)
                    </span>
                    {band.isApplicableBand ? (
                      <span className="text-[11px] tabular-nums">
                        Excess above ₦800k: ₦ {formatKobo(band.taxableAmountKobo)}
                      </span>
                    ) : null}
                  </dt>
                  <dd className="font-medium text-neutral-900 tabular-nums whitespace-nowrap">
                    ₦ {formatKobo(band.taxKobo)}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        ) : null}
      </div>
    </aside>
  );
}
