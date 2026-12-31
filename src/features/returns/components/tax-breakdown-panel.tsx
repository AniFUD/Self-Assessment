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
  valueKobo: number;
  highlight?: "credit" | "penalty" | "strong";
  badge?: string;
}

export function TaxBreakdownPanel({ result, isNtaa2026Year }: TaxBreakdownPanelProps) {
  const excludedKobo = result.totalFiiExcludedKobo + result.exemptCloKobo;

  const card1: readonly SummaryRow[] = [
    { label: "Gross Income (Normal Base)", valueKobo: result.grossIncomeKobo },
    { label: "FII / CLO Excluded", valueKobo: excludedKobo },
    { label: "Net Adjustments", valueKobo: result.netAdjustmentsKobo },
    { label: "Existing Reliefs", valueKobo: result.existingReliefsKobo },
    { label: "Taxable Income", valueKobo: result.taxableIncomeKobo, highlight: "strong" },
  ];

  const card2: readonly SummaryRow[] = [
    {
      label: "Computed Tax Liability",
      valueKobo: result.computedTaxLiabilityKobo,
      badge: result.minimumWageExemptionEligible ? "Min. Wage Exempt" : undefined,
    },
    { label: "Withholding Tax (WHT)", valueKobo: result.whtCreditsKobo },
    { label: "Other Remittances", valueKobo: result.otherRemittancesKobo },
    {
      label: "Validated Rent Relief",
      valueKobo: result.rentReliefKobo,
      badge: result.rentReliefQualified ? "Post-Tax" : undefined,
    },
  ];

  const card3: SummaryRow[] = [
    {
      label: "Final Tax Payable",
      valueKobo: result.finalTaxPayableKobo,
      highlight: result.balancePosition === "NEGATIVE_CREDIT" ? "credit" : "strong",
      badge:
        result.balancePosition === "NEGATIVE_CREDIT"
          ? "Credit"
          : result.balancePosition === "NIL_BALANCE" && result.minimumWageExemptionEligible
            ? "Exempt"
            : undefined,
    },
  ];

  if (result.totalStatutoryPenaltiesKobo > 0) {
    card3.push(
      {
        label: `Late Filing Penalty (${result.monthsLate}m)`,
        valueKobo: result.lateFilingPenaltyKobo,
        highlight: "penalty",
      },
      {
        label: "Late Payment Penalty (10%)",
        valueKobo: result.latePaymentPenaltyKobo,
        highlight: result.latePaymentPenaltyKobo > 0 ? "penalty" : undefined,
      },
      {
        label: "Total Bill Payable",
        valueKobo: result.totalBillPayableKobo,
        highlight: "strong",
      },
    );
  }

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
            The NTAA 2025 / NTA 2025 schedule applies from assessment year <strong>2026</strong>.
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
                    <span>{row.label} (₦)</span>
                    {row.badge ? (
                      <span className="inline-flex rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-900">
                        {row.badge}
                      </span>
                    ) : null}
                  </dt>
                  <motion.dd
                    key={`${row.label}-${row.valueKobo}`}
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
                    {isNtaa2026Year ? formatKobo(row.valueKobo) : "0.00"}
                  </motion.dd>
                </div>
              ))}
            </dl>
            {cardIndex === 1 && isNtaa2026Year ? (
              <p className="px-1 text-[11px] leading-4 text-neutral-600">
                CRA abolished from 2026 (₦0.00). Post-tax order: WHT → Remittances → Rent Relief.
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </aside>
  );
}
