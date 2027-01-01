import { type Kobo, percentOfKobo, sumKobo } from "@/lib/money";

export const NTAA_2026_CONSTANTS = {
  regime: "NTAA_2025_2026" as const,
  cloExemptCapKobo: 50_000_000 * 100,
  minimumWageAnnualCapKobo: 840_000 * 100,
  rentReliefRatePercent: 20,
  rentReliefCapKobo: 500_000 * 100,
  lateFilingFirstMonthKobo: 100_000 * 100,
  lateFilingSubsequentMonthKobo: 50_000 * 100,
  latePaymentRatePercent: 10,
} as const;

export interface TaxBandBracket {
  readonly bandNumber: number;
  readonly label: string;
  readonly widthKobo: Kobo | null; // null = unbounded
  readonly ratePercent: number;
}

export const NTA_2025_PROGRESSIVE_BANDS: readonly TaxBandBracket[] = [
  { bandNumber: 1, label: "First ₦800,000", widthKobo: 800_000 * 100, ratePercent: 0 },
  { bandNumber: 2, label: "Next ₦2,200,000", widthKobo: 2_200_000 * 100, ratePercent: 15 },
  { bandNumber: 3, label: "Next ₦9,000,000", widthKobo: 9_000_000 * 100, ratePercent: 18 },
  { bandNumber: 4, label: "Next ₦13,000,000", widthKobo: 13_000_000 * 100, ratePercent: 21 },
  { bandNumber: 5, label: "Next ₦25,000,000", widthKobo: 25_000_000 * 100, ratePercent: 23 },
  { bandNumber: 6, label: "Excess above ₦50,000,000", widthKobo: null, ratePercent: 25 },
];

export type BalancePosition = "POSITIVE_PAYABLE" | "NEGATIVE_CREDIT" | "NIL_BALANCE";

export interface RentReliefInput {
  isTenant: boolean;
  declaredAnnualRentKobo: Kobo;
  receiptUploaded: boolean;
  receiptValidated: boolean;
  receiptAmountKobo: Kobo;
}

export interface Ntaa2026TaxInput {
  assessmentYear: number;
  /** ISO date string YYYY-MM-DD (e.g. "2026-12-31" or "2027-06-15") */
  filingDate: string;

  // Step 1 — Earned Income
  employmentIncomeKobo: Kobo;
  otherEarnedIncomeExclCloKobo: Kobo;
  cloDeclaredKobo: Kobo;

  // Step 2 — Unearned Income & FII
  dividendsKobo: Kobo;
  shortTermSecuritiesInterestKobo: Kobo;
  longTermSecuritiesInterestKobo: Kobo;
  otherTaxableUnearnedKobo: Kobo;
  annuityKobo: Kobo;

  // Step 3 — Capital Gains
  grossCapitalGainsKobo: Kobo;
  chargeableGainsDeductionKobo: Kobo;

  // Step 4 — Adjustments & Existing Reliefs
  addBacksAndBalancingChargeKobo: Kobo;
  allowableAdjustmentsAndLossesKobo: Kobo;
  lifeAssuranceKobo: Kobo;
  nhisKobo: Kobo;
  npsStatutoryKobo: Kobo;
  npsVoluntaryKobo: Kobo;
  nhfKobo: Kobo;
  ownerOccupiedInterestKobo: Kobo;
  otherStatutoryDeductionsKobo: Kobo;

  // Step 6 — Post-Tax Credits & Rent Relief
  whtCreditsKobo: Kobo;
  otherRemittancesKobo: Kobo;
  rentRelief: RentReliefInput;
}

export interface BandComputationLine {
  bandNumber: number;
  label: string;
  ratePercent: number;
  taxableAmountKobo: Kobo;
  taxKobo: Kobo;
}

export interface Ntaa2026TaxResult {
  regime: "NTAA_2025_2026";
  assessmentYear: number;
  statutoryDeadline: string;
  filingDate: string;

  // Step 1
  cloDeclaredKobo: Kobo;
  exemptCloKobo: Kobo;
  taxableCloKobo: Kobo;
  taxableEarnedIncomeKobo: Kobo;

  // Step 2
  totalFiiExcludedKobo: Kobo;
  annuityExcludedKobo: Kobo;
  taxableUnearnedIncomeKobo: Kobo;

  // Step 3
  declaredCapitalGainsKobo: Kobo;

  // Step 4
  grossIncomeKobo: Kobo;
  netAdjustmentsKobo: Kobo;
  existingReliefsKobo: Kobo;
  consolidatedReliefAllowanceKobo: 0;
  taxableIncomeKobo: Kobo;

  // Step 5
  minimumWageExemptionEligible: boolean;
  bands: readonly BandComputationLine[];
  computedTaxLiabilityKobo: Kobo;

  // Step 6 (Strict Post-Tax Order — NO Zero Floor)
  whtCreditsKobo: Kobo;
  taxAfterWhtKobo: Kobo;
  otherRemittancesKobo: Kobo;
  taxAfterOtherRemittanceKobo: Kobo;
  rentReliefQualified: boolean;
  rentReliefKobo: Kobo;
  finalTaxPayableKobo: Kobo;
  balancePosition: BalancePosition;

  // Step 7 (Section 101 Penalties)
  monthsLate: number;
  lateFilingPenaltyKobo: Kobo;
  latePaymentPenaltyKobo: Kobo;
  totalStatutoryPenaltiesKobo: Kobo;
  totalBillPayableKobo: Kobo;
}

/**
 * Computes elapsed calendar months (or part thereof) past 31 March of (assessmentYear + 1).
 */
export function computeMonthsLate(assessmentYear: number, filingDateIso: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(filingDateIso.trim());
  if (!match) return 0;
  const year = Number.parseInt(match[1] ?? "0", 10);
  const month = Number.parseInt(match[2] ?? "0", 10);
  const day = Number.parseInt(match[3] ?? "0", 10);

  const deadlineYear = assessmentYear + 1;
  // On or before 31 March of (Y + 1) -> 0 months late
  if (year < deadlineYear) return 0;
  if (year === deadlineYear && (month < 3 || (month === 3 && day <= 31))) return 0;

  return (year - deadlineYear) * 12 + (month - 3);
}

export function isRentReliefQualified(rent: RentReliefInput): boolean {
  return (
    rent.isTenant &&
    rent.declaredAnnualRentKobo > 0 &&
    rent.receiptUploaded &&
    rent.receiptValidated &&
    rent.receiptAmountKobo === rent.declaredAnnualRentKobo
  );
}

export function computeNtaa2026Tax(input: Ntaa2026TaxInput): Ntaa2026TaxResult {
  const clampNonNeg = (v: Kobo) => Math.max(0, Math.trunc(v));

  // Step 1 — Earned Income & CLO Exemption
  const employmentKobo = clampNonNeg(input.employmentIncomeKobo);
  const otherEarnedKobo = clampNonNeg(input.otherEarnedIncomeExclCloKobo);
  const cloDeclaredKobo = clampNonNeg(input.cloDeclaredKobo);

  const exemptCloKobo = Math.min(cloDeclaredKobo, NTAA_2026_CONSTANTS.cloExemptCapKobo);
  const taxableCloKobo = Math.max(0, cloDeclaredKobo - NTAA_2026_CONSTANTS.cloExemptCapKobo);
  const taxableEarnedIncomeKobo = employmentKobo + otherEarnedKobo + taxableCloKobo;

  // Step 2 — Unearned Income & FII Exclusions
  const dividendsKobo = clampNonNeg(input.dividendsKobo);
  const shortTermKobo = clampNonNeg(input.shortTermSecuritiesInterestKobo);
  const longTermKobo = clampNonNeg(input.longTermSecuritiesInterestKobo);
  const otherUnearnedKobo = clampNonNeg(input.otherTaxableUnearnedKobo);
  const annuityExcludedKobo = clampNonNeg(input.annuityKobo);

  const totalFiiExcludedKobo = dividendsKobo + shortTermKobo;
  const taxableUnearnedIncomeKobo = longTermKobo + otherUnearnedKobo;

  // Step 3 — Capital Gains
  const declaredCapitalGainsKobo = Math.max(
    0,
    clampNonNeg(input.grossCapitalGainsKobo) - clampNonNeg(input.chargeableGainsDeductionKobo),
  );

  // Step 4 — Gross Income, Net Adjustments, Existing Reliefs & Taxable Income
  const grossIncomeKobo =
    taxableEarnedIncomeKobo + taxableUnearnedIncomeKobo + declaredCapitalGainsKobo;

  const netAdjustmentsKobo =
    clampNonNeg(input.addBacksAndBalancingChargeKobo) -
    clampNonNeg(input.allowableAdjustmentsAndLossesKobo);

  const existingReliefsKobo = sumKobo([
    clampNonNeg(input.lifeAssuranceKobo),
    clampNonNeg(input.nhisKobo),
    clampNonNeg(input.npsStatutoryKobo),
    clampNonNeg(input.npsVoluntaryKobo),
    clampNonNeg(input.nhfKobo),
    clampNonNeg(input.ownerOccupiedInterestKobo),
    clampNonNeg(input.otherStatutoryDeductionsKobo),
  ]);

  const taxableIncomeKobo = Math.max(0, grossIncomeKobo + netAdjustmentsKobo - existingReliefsKobo);

  // Step 5 — Minimum Wage Exemption & Progressive 2026 Bands
  const nonEmploymentIncomeKobo =
    otherEarnedKobo +
    taxableCloKobo +
    taxableUnearnedIncomeKobo +
    declaredCapitalGainsKobo +
    totalFiiExcludedKobo +
    annuityExcludedKobo;

  const minimumWageExemptionEligible =
    employmentKobo > 0 &&
    nonEmploymentIncomeKobo === 0 &&
    grossIncomeKobo <= NTAA_2026_CONSTANTS.minimumWageAnnualCapKobo;

  const bands: BandComputationLine[] = [];
  let computedTaxLiabilityKobo = 0;

  if (minimumWageExemptionEligible) {
    for (const b of NTA_2025_PROGRESSIVE_BANDS) {
      bands.push({
        bandNumber: b.bandNumber,
        label: b.label,
        ratePercent: b.ratePercent,
        taxableAmountKobo: 0,
        taxKobo: 0,
      });
    }
  } else {
    let remaining = taxableIncomeKobo;
    for (const b of NTA_2025_PROGRESSIVE_BANDS) {
      const slice =
        remaining <= 0
          ? 0
          : b.widthKobo === null
            ? remaining
            : Math.min(remaining, b.widthKobo);
      const taxKobo = percentOfKobo(slice, b.ratePercent);
      bands.push({
        bandNumber: b.bandNumber,
        label: b.label,
        ratePercent: b.ratePercent,
        taxableAmountKobo: slice,
        taxKobo,
      });
      computedTaxLiabilityKobo += taxKobo;
      remaining -= slice;
    }
  }

  // Step 6 — Strict Post-Tax Deduction Sequence & Validated Rent Relief (NO Zero Floor)
  const whtCreditsKobo = clampNonNeg(input.whtCreditsKobo);
  const taxAfterWhtKobo = computedTaxLiabilityKobo - whtCreditsKobo;

  const otherRemittancesKobo = clampNonNeg(input.otherRemittancesKobo);
  const taxAfterOtherRemittanceKobo = taxAfterWhtKobo - otherRemittancesKobo;

  const rentReliefQualified = isRentReliefQualified(input.rentRelief);
  const rentReliefKobo = rentReliefQualified
    ? Math.min(
        percentOfKobo(
          clampNonNeg(input.rentRelief.declaredAnnualRentKobo),
          NTAA_2026_CONSTANTS.rentReliefRatePercent,
        ),
        NTAA_2026_CONSTANTS.rentReliefCapKobo,
      )
    : 0;

  const finalTaxPayableKobo = taxAfterOtherRemittanceKobo - rentReliefKobo;
  const balancePosition: BalancePosition =
    finalTaxPayableKobo > 0
      ? "POSITIVE_PAYABLE"
      : finalTaxPayableKobo < 0
        ? "NEGATIVE_CREDIT"
        : "NIL_BALANCE";

  // Step 7 — Section 101 Statutory Penalties
  const monthsLate = computeMonthsLate(input.assessmentYear, input.filingDate);
  const lateFilingPenaltyKobo =
    monthsLate === 0
      ? 0
      : NTAA_2026_CONSTANTS.lateFilingFirstMonthKobo +
        (monthsLate - 1) * NTAA_2026_CONSTANTS.lateFilingSubsequentMonthKobo;

  const latePaymentPenaltyKobo =
    monthsLate >= 1 && finalTaxPayableKobo > 0
      ? percentOfKobo(finalTaxPayableKobo, NTAA_2026_CONSTANTS.latePaymentRatePercent)
      : 0;

  const totalStatutoryPenaltiesKobo = lateFilingPenaltyKobo + latePaymentPenaltyKobo;
  const totalBillPayableKobo =
    totalStatutoryPenaltiesKobo > 0
      ? Math.max(0, finalTaxPayableKobo) + totalStatutoryPenaltiesKobo
      : finalTaxPayableKobo;

  return {
    regime: "NTAA_2025_2026",
    assessmentYear: input.assessmentYear,
    statutoryDeadline: `${input.assessmentYear + 1}-03-31`,
    filingDate: input.filingDate,

    cloDeclaredKobo,
    exemptCloKobo,
    taxableCloKobo,
    taxableEarnedIncomeKobo,

    totalFiiExcludedKobo,
    annuityExcludedKobo,
    taxableUnearnedIncomeKobo,

    declaredCapitalGainsKobo,

    grossIncomeKobo,
    netAdjustmentsKobo,
    existingReliefsKobo,
    consolidatedReliefAllowanceKobo: 0,
    taxableIncomeKobo,

    minimumWageExemptionEligible,
    bands,
    computedTaxLiabilityKobo,

    whtCreditsKobo,
    taxAfterWhtKobo,
    otherRemittancesKobo,
    taxAfterOtherRemittanceKobo,
    rentReliefQualified,
    rentReliefKobo,
    finalTaxPayableKobo,
    balancePosition,

    monthsLate,
    lateFilingPenaltyKobo,
    latePaymentPenaltyKobo,
    totalStatutoryPenaltiesKobo,
    totalBillPayableKobo,
  };
}
