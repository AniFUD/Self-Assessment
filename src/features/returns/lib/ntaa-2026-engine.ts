import { type Kobo, percentOfKobo, ratioHalfUpKobo, sumKobo } from "@/lib/money";

export const NTAA_2026_CONSTANTS = {
  regime: "NTAA_2025_2026" as const,
  policyVersion: "2.0" as const,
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

export type BalancePosition = "DEBIT_BALANCE" | "NEGATIVE_CREDIT" | "NIL_BALANCE";

export type RentEvidenceStatus =
  | "NOT_CLAIMED"
  | "PENDING_REVIEW"
  | "ADMITTED_FULL"
  | "ADMITTED_PARTIAL"
  | "REJECTED";

export type StatutoryInterestStatus =
  | "NOT_APPLICABLE"
  | "CALCULATED"
  | "INTEREST_PENDING_POLICY";

export interface RentReliefInput {
  isTenant: boolean;
  /** Total rent paid by the claimant (or total tenancy rent before tenantSharePercent). */
  declaredAnnualRentKobo: Kobo;
  receiptUploaded: boolean;
  receiptValidated: boolean;
  receiptAmountKobo: Kobo;
  /** Optional explicit lifecycle status (derived automatically if omitted). */
  evidenceStatus?: RentEvidenceStatus;
  /** Number of eligible tenancy months falling in the relevant income year (default 12). */
  eligibleMonthsInYear?: number;
  /** Total months covered by the rent payment (default 12). */
  totalMonthsCovered?: number;
  /** Claimant's share of tenancy rent as integer percentage 1..100 (default 100). */
  tenantSharePercent?: number;
}

export interface Ntaa2026TaxInput {
  /** Calendar income/basis year (e.g. 2026 -> return assessment year 2027, due 31 Mar 2027). */
  assessmentYear: number;
  /** ISO date string YYYY-MM-DD of actual filing submission (or calculation-as-of date). */
  filingDate: string;
  /** Optional authorised filing deadline extension ISO date (defaults to (Y+1)-03-31). */
  effectiveFilingDueDate?: string;
  /** Optional payment evaluation as-of date ISO string (defaults to filingDate). */
  paymentAsOfDate?: string;
  /** Optional effective payment due date ISO string (defaults to (Y+1)-03-31, independent of filing extension). */
  effectivePaymentDueDate?: string;

  // Step 1 & 2 — Employment, Business, Retirement & CLO
  employmentIncomeKobo: Kobo;
  /** When true, employment income has already been taxed at source (PAYE) by the employer and is excluded from further PIT. */
  employmentTaxedAtSource?: boolean;
  /** Optional explicit override for minimum-wage employment qualification (defaults to employment > 0 && <= ₦840,000). */
  qualifyingMinimumWageEmployment?: boolean;
  otherEarnedIncomeExclCloKobo: Kobo;
  /** Qualifying statutory pension/gratuity under NTA §163(1)(i) — excluded from ordinary PIT. */
  exemptPensionGratuityKobo?: Kobo;
  cloDeclaredKobo: Kobo;

  // Step 2.4 — Investment & Other Income
  /** Nigerian company dividends with qualifying final tax (NTAA §51(3)). */
  dividendsKobo: Kobo;
  /** Short-term securities interest with qualifying final tax (NTAA §51(5)). */
  shortTermSecuritiesInterestKobo: Kobo;
  /** Qualifying corporate bond interest with final tax (NTAA §51(5)). */
  corporateBondInterestFinalTaxKobo?: Kobo;
  /** Qualifying Federal/State Government bond income — exempt under NTA §163(1)(n). */
  governmentBondExemptKobo?: Kobo;
  /** Other taxable securities/long-term interest. */
  longTermSecuritiesInterestKobo: Kobo;
  otherTaxableUnearnedKobo: Kobo;
  /** Annuity receipts — ordinarily taxable under NTA §4 unless annuityExempt is explicitly true. */
  annuityKobo: Kobo;
  annuityExempt?: boolean;

  // Step 3 — Chargeable Gains (net statutory chargeable gains; CLO excess added once automatically)
  grossCapitalGainsKobo: Kobo;
  chargeableGainsDeductionKobo: Kobo;

  // Step 4 — Permitted Adjustments & Losses
  addBacksAndBalancingChargeKobo: Kobo;
  allowableAdjustmentsAndLossesKobo: Kobo;

  // Step 5 — Eligible Personal Deductions (Pre-Tax, including Rent Relief)
  lifeAssuranceKobo: Kobo;
  nhisKobo: Kobo;
  npsStatutoryKobo: Kobo;
  npsVoluntaryKobo: Kobo;
  nhfKobo: Kobo;
  ownerOccupiedInterestKobo: Kobo;
  otherStatutoryDeductionsKobo: Kobo;
  /** Legacy CRA input is always ignored/zeroed under NTA 2025 (PIT-032). */
  legacyCraIgnoredKobo?: Kobo;
  rentRelief: RentReliefInput;

  // Step 7 — Eligible Post-Tax Credits (never include final-tax WHT on excluded FII)
  whtCreditsKobo: Kobo;
  otherRemittancesKobo: Kobo;

  // Step 9 & 10 — Payment Ledger, Authorised Remissions & Interest Configuration
  /** Principal paid on or before effectivePaymentDueDate (reduces unpaid principal at default). */
  paidPrincipalByDeadlineKobo?: Kobo;
  /** Principal settled after the deadline (reduces outstanding tax principal, does not erase §65 penalty). */
  subsequentPrincipalSettlementsKobo?: Kobo;
  /** Optional approved statutory interest amount (when policy schedule is configured). */
  configuredStatutoryInterestKobo?: Kobo | null;
  /** Authorised NTAA §66 remissions (never reduce tax principal). */
  filingPenaltyRemissionKobo?: Kobo;
  paymentPenaltyRemissionKobo?: Kobo;
  interestRemissionKobo?: Kobo;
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
  policyVersion: "2.0";
  /** Income/basis year (e.g. 2026). */
  assessmentYear: number;
  /** Annual return assessment/filing year (Y + 1, e.g. 2027). */
  returnAssessmentYear: number;
  statutoryDeadline: string;
  effectiveFilingDueDate: string;
  effectivePaymentDueDate: string;
  filingDate: string;
  paymentAsOfDate: string;

  // Step 1 & 2 — Income Classification & Exemptions
  /** Summation of all declared/inputted earned income (before exemptions/exclusions). */
  statutoryIncomeKobo: Kobo;
  /** Employment income excluded from further PIT because PAYE was deducted at source by the employer. */
  employmentTaxedAtSourceExcludedKobo: Kobo;
  exemptMinimumWageEmploymentKobo: Kobo;
  minimumWageExemptionEligible: boolean;
  exemptPensionGratuityKobo: Kobo;
  cloDeclaredKobo: Kobo;
  exemptCloKobo: Kobo;
  chargeableCloGainKobo: Kobo;
  /** Backwards-compatible alias for chargeableCloGainKobo. */
  taxableCloKobo: Kobo;
  taxableEarnedIncomeKobo: Kobo;

  totalFiiExcludedKobo: Kobo;
  governmentBondExemptKobo: Kobo;
  annuityExcludedKobo: Kobo;
  taxableAnnuityKobo: Kobo;
  taxableUnearnedIncomeKobo: Kobo;
  totalExemptAndFinalTaxExcludedKobo: Kobo;

  // Step 3 — Chargeable Gains (includes chargeableCloGainKobo once)
  otherChargeableGainsKobo: Kobo;
  declaredCapitalGainsKobo: Kobo;

  // Step 4 — Total Income after Adjustments
  grossIncomeKobo: Kobo;
  netAdjustmentsKobo: Kobo;
  totalIncomeKobo: Kobo;

  // Step 5 — Eligible Personal Deductions (Pre-Tax) & Chargeable Income
  otherEligibleDeductionsKobo: Kobo;
  /** Backwards-compatible alias for otherEligibleDeductionsKobo. */
  existingReliefsKobo: Kobo;
  consolidatedReliefAllowanceKobo: 0;
  rentEvidenceStatus: RentEvidenceStatus;
  eligibleAnnualRentKobo: Kobo;
  rentReliefQualified: boolean;
  rentReliefKobo: Kobo;
  totalEligibleDeductionsKobo: Kobo;
  chargeableIncomeKobo: Kobo;
  /** Backwards-compatible alias for chargeableIncomeKobo. */
  taxableIncomeKobo: Kobo;

  // Step 6 — Progressive PIT
  bands: readonly BandComputationLine[];
  computedTaxLiabilityKobo: Kobo;

  // Step 7 — Post-Tax Credits & Signed Assessment Balance (NO Zero Floor)
  whtCreditsKobo: Kobo;
  taxAfterWhtKobo: Kobo;
  otherRemittancesKobo: Kobo;
  totalAdmittedCreditsKobo: Kobo;
  netAssessmentBalanceKobo: Kobo;
  /** Backwards-compatible alias for netAssessmentBalanceKobo. */
  finalTaxPayableKobo: Kobo;
  taxPrincipalDueKobo: Kobo;
  creditPositionKobo: Kobo;
  balancePosition: BalancePosition;

  // Step 8 — Filing Default Penalty (NTAA §101, independent of payment default)
  monthsLate: number;
  grossLateFilingPenaltyKobo: Kobo;
  lateFilingPenaltyKobo: Kobo;

  // Step 9 — Payment Default Penalty & Interest (NTAA §§49, 65–67, independent of filing)
  paymentDefaultOccurred: boolean;
  unpaidPrincipalAtDefaultKobo: Kobo;
  grossLatePaymentPenaltyKobo: Kobo;
  latePaymentPenaltyKobo: Kobo;
  interestStatus: StatutoryInterestStatus;
  grossStatutoryInterestKobo: Kobo | null;
  netStatutoryInterestKobo: Kobo | null;

  // Step 10 — Ledger Collectible Summary
  outstandingTaxPrincipalKobo: Kobo;
  totalStatutoryPenaltiesKobo: Kobo;
  knownCollectibleSubtotalKobo: Kobo;
  /** Equal to knownCollectibleSubtotalKobo when interest is not pending; otherwise known subtotal before interest. */
  totalBillPayableKobo: Kobo;
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  return {
    year: Number.parseInt(match[1] ?? "0", 10),
    month: Number.parseInt(match[2] ?? "0", 10),
    day: Number.parseInt(match[3] ?? "0", 10),
  };
}

function isDateAfter(dateIso: string, deadlineIso: string): boolean {
  const d = parseIsoDate(dateIso);
  const dl = parseIsoDate(deadlineIso);
  if (!d || !dl) return false;
  if (d.year !== dl.year) return d.year > dl.year;
  if (d.month !== dl.month) return d.month > dl.month;
  return d.day > dl.day;
}

/**
 * Computes illustrative chargeable months of continuing filing default past effectiveFilingDueDate.
 * For an ordinary 31 March (Y+1) deadline:
 * - On/before 31 Mar -> 0 months
 * - Any date in April -> 1 month
 * - Any date in May -> 2 months
 * - 15 June -> 3 months
 */
export function computeMonthsLate(
  assessmentYear: number,
  filingDateIso: string,
  effectiveFilingDueDateIso?: string,
): number {
  const deadlineIso = effectiveFilingDueDateIso ?? `${assessmentYear + 1}-03-31`;
  if (!isDateAfter(filingDateIso, deadlineIso)) return 0;

  const d = parseIsoDate(filingDateIso);
  const dl = parseIsoDate(deadlineIso);
  if (!d || !dl) return 0;

  const calendarMonthDiff = (d.year - dl.year) * 12 + (d.month - dl.month);
  if (calendarMonthDiff <= 0) return 1;
  // If deadline is end-of-month (e.g. 31 March), April is calendarMonthDiff = 1 -> 1st month of default.
  // If deadline is mid-month (e.g. 15 April) and filing is 20 May, that's 2 months of default.
  return d.day > dl.day ? calendarMonthDiff + 1 : calendarMonthDiff;
}

/**
 * Computes prorated and tenant-share-allocated eligible annual rent in exact integer kobo.
 * Uses a single unrounded BigInt fraction to avoid premature intermediate rounding.
 */
export function computeEligibleAnnualRentKobo(rent: RentReliefInput): Kobo {
  if (!rent.isTenant || rent.declaredAnnualRentKobo <= 0) return 0;
  const totalMonths = Math.max(1, Math.trunc(rent.totalMonthsCovered ?? 12));
  const eligibleMonths = Math.min(
    totalMonths,
    Math.max(0, Math.trunc(rent.eligibleMonthsInYear ?? totalMonths)),
  );
  const sharePercent = Math.min(100, Math.max(0, Math.trunc(rent.tenantSharePercent ?? 100)));
  if (eligibleMonths === 0 || sharePercent === 0) return 0;

  // Exact combined ratio: declaredRent * (sharePercent * eligibleMonths) / (100 * totalMonths)
  return ratioHalfUpKobo(
    Math.max(0, Math.trunc(rent.declaredAnnualRentKobo)),
    sharePercent * eligibleMonths,
    100 * totalMonths,
  );
}

export function resolveRentEvidenceStatus(rent: RentReliefInput): RentEvidenceStatus {
  if (rent.evidenceStatus) return rent.evidenceStatus;
  if (!rent.isTenant || rent.declaredAnnualRentKobo <= 0) return "NOT_CLAIMED";
  if (!rent.receiptUploaded || !rent.receiptValidated) return "PENDING_REVIEW";
  const allocated = computeEligibleAnnualRentKobo(rent);
  if (allocated <= 0) return "NOT_CLAIMED";
  // Receipt may equal or exceed relevant-year allocation (e.g., multi-year rent receipt covering 24 months)
  if (rent.receiptAmountKobo >= allocated) return "ADMITTED_FULL";
  if (rent.receiptAmountKobo > 0) return "ADMITTED_PARTIAL";
  return "REJECTED";
}

export function isRentReliefQualified(rent: RentReliefInput): boolean {
  const status = resolveRentEvidenceStatus(rent);
  return status === "ADMITTED_FULL" || status === "ADMITTED_PARTIAL";
}

export function computeNtaa2026Tax(input: Ntaa2026TaxInput): Ntaa2026TaxResult {
  const clampNonNeg = (v: Kobo | undefined) =>
    v !== undefined && Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0;

  const returnAssessmentYear = input.assessmentYear + 1;
  const statutoryDeadline = `${returnAssessmentYear}-03-31`;
  const effectiveFilingDueDate = input.effectiveFilingDueDate ?? statutoryDeadline;
  const effectivePaymentDueDate = input.effectivePaymentDueDate ?? statutoryDeadline;
  const paymentAsOfDate = input.paymentAsOfDate ?? input.filingDate;

  // Step 1 & 2 — Employment, Minimum Wage Exemption, Pension/Gratuity & CLO
  const employmentKobo = clampNonNeg(input.employmentIncomeKobo);
  const otherEarnedKobo = clampNonNeg(input.otherEarnedIncomeExclCloKobo);
  const exemptPensionGratuityKobo = clampNonNeg(input.exemptPensionGratuityKobo);
  const cloDeclaredKobo = clampNonNeg(input.cloDeclaredKobo);
  const statutoryIncomeKobo = sumKobo([
    employmentKobo,
    otherEarnedKobo,
    exemptPensionGratuityKobo,
    cloDeclaredKobo,
  ]);

  // NTA §163(1)(t) & Employer PAYE at source:
  // If employment income has already had PAYE deducted at source by the employer, exclude it once from further PIT.
  const minimumWageExemptionEligible =
    input.qualifyingMinimumWageEmployment !== undefined
      ? input.qualifyingMinimumWageEmployment && employmentKobo > 0
      : employmentKobo > 0 && employmentKobo <= NTAA_2026_CONSTANTS.minimumWageAnnualCapKobo;

  const employmentTaxedAtSourceExcludedKobo = input.employmentTaxedAtSource ? employmentKobo : 0;
  const exemptMinimumWageEmploymentKobo =
    !input.employmentTaxedAtSource && minimumWageExemptionEligible ? employmentKobo : 0;
  const taxableEmploymentKobo =
    employmentKobo - employmentTaxedAtSourceExcludedKobo - exemptMinimumWageEmploymentKobo;

  // NTA §§50, 163(1)(l): CLO up to ₦50m exempt; excess is a Chargeable Gain (NOT earned income)
  const exemptCloKobo = Math.min(cloDeclaredKobo, NTAA_2026_CONSTANTS.cloExemptCapKobo);
  const chargeableCloGainKobo = Math.max(0, cloDeclaredKobo - NTAA_2026_CONSTANTS.cloExemptCapKobo);
  const taxableEarnedIncomeKobo = taxableEmploymentKobo + otherEarnedKobo;

  // Step 2.4 — Investment, Annuity & Final-Tax / Exempt Income
  const dividendsKobo = clampNonNeg(input.dividendsKobo);
  const shortTermKobo = clampNonNeg(input.shortTermSecuritiesInterestKobo);
  const corporateBondFinalTaxKobo = clampNonNeg(input.corporateBondInterestFinalTaxKobo);
  const governmentBondExemptKobo = clampNonNeg(input.governmentBondExemptKobo);
  const longTermKobo = clampNonNeg(input.longTermSecuritiesInterestKobo);
  const otherUnearnedKobo = clampNonNeg(input.otherTaxableUnearnedKobo);
  const annuityRawKobo = clampNonNeg(input.annuityKobo);

  const annuityExcludedKobo = input.annuityExempt ? annuityRawKobo : 0;
  const taxableAnnuityKobo = input.annuityExempt ? 0 : annuityRawKobo;

  const totalFiiExcludedKobo = dividendsKobo + shortTermKobo + corporateBondFinalTaxKobo;
  const taxableUnearnedIncomeKobo = longTermKobo + otherUnearnedKobo + taxableAnnuityKobo;

  const totalExemptAndFinalTaxExcludedKobo = sumKobo([
    employmentTaxedAtSourceExcludedKobo,
    exemptMinimumWageEmploymentKobo,
    exemptPensionGratuityKobo,
    exemptCloKobo,
    totalFiiExcludedKobo,
    governmentBondExemptKobo,
    annuityExcludedKobo,
  ]);

  // Step 3 — Chargeable Gains (includes chargeableCloGainKobo once)
  const otherChargeableGainsKobo = Math.max(
    0,
    clampNonNeg(input.grossCapitalGainsKobo) - clampNonNeg(input.chargeableGainsDeductionKobo),
  );
  const declaredCapitalGainsKobo = otherChargeableGainsKobo + chargeableCloGainKobo;

  // Step 4 — Total Income after Permitted Adjustments
  const grossIncomeKobo =
    taxableEarnedIncomeKobo + taxableUnearnedIncomeKobo + declaredCapitalGainsKobo;

  const netAdjustmentsKobo =
    clampNonNeg(input.addBacksAndBalancingChargeKobo) -
    clampNonNeg(input.allowableAdjustmentsAndLossesKobo);

  const totalIncomeKobo = Math.max(0, grossIncomeKobo + netAdjustmentsKobo);

  // Step 5 — Eligible Personal Deductions (Pre-Tax, including Rent Relief) & Chargeable Income
  const otherEligibleDeductionsKobo = sumKobo([
    clampNonNeg(input.lifeAssuranceKobo),
    clampNonNeg(input.nhisKobo),
    clampNonNeg(input.npsStatutoryKobo),
    clampNonNeg(input.npsVoluntaryKobo),
    clampNonNeg(input.nhfKobo),
    clampNonNeg(input.ownerOccupiedInterestKobo),
    clampNonNeg(input.otherStatutoryDeductionsKobo),
  ]);

  const rentEvidenceStatus = resolveRentEvidenceStatus(input.rentRelief);
  const rentReliefQualified =
    rentEvidenceStatus === "ADMITTED_FULL" || rentEvidenceStatus === "ADMITTED_PARTIAL";
  const allocatedRentKobo = computeEligibleAnnualRentKobo(input.rentRelief);
  const eligibleAnnualRentKobo =
    rentEvidenceStatus === "ADMITTED_FULL"
      ? allocatedRentKobo
      : rentEvidenceStatus === "ADMITTED_PARTIAL"
        ? Math.min(allocatedRentKobo, clampNonNeg(input.rentRelief.receiptAmountKobo))
        : 0;

  const rentReliefKobo = rentReliefQualified
    ? Math.min(
        percentOfKobo(eligibleAnnualRentKobo, NTAA_2026_CONSTANTS.rentReliefRatePercent),
        NTAA_2026_CONSTANTS.rentReliefCapKobo,
      )
    : 0;

  const totalEligibleDeductionsKobo = otherEligibleDeductionsKobo + rentReliefKobo;
  // NTA §30(2)(a)(vi): Rent Relief is deducted BEFORE progressive tax bands; floor at 0 (no refund from reliefs alone)
  const chargeableIncomeKobo = Math.max(0, totalIncomeKobo - totalEligibleDeductionsKobo);

  // Step 6 — Progressive 2026 PIT Bands (NTA §58 & Fourth Schedule)
  const bands: BandComputationLine[] = [];
  let computedTaxLiabilityKobo = 0;
  let remaining = chargeableIncomeKobo;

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

  // Step 7 — Eligible Post-Tax Credits & Signed Assessment Balance (NO Zero Floor)
  const whtCreditsKobo = clampNonNeg(input.whtCreditsKobo);
  const taxAfterWhtKobo = computedTaxLiabilityKobo - whtCreditsKobo;
  const otherRemittancesKobo = clampNonNeg(input.otherRemittancesKobo);
  const totalAdmittedCreditsKobo = whtCreditsKobo + otherRemittancesKobo;

  const netAssessmentBalanceKobo = computedTaxLiabilityKobo - totalAdmittedCreditsKobo;
  const taxPrincipalDueKobo = Math.max(0, netAssessmentBalanceKobo);
  const creditPositionKobo = Math.max(0, -netAssessmentBalanceKobo);

  const balancePosition: BalancePosition =
    netAssessmentBalanceKobo > 0
      ? "DEBIT_BALANCE"
      : netAssessmentBalanceKobo < 0
        ? "NEGATIVE_CREDIT"
        : "NIL_BALANCE";

  // Step 8 — Filing Default Penalty (NTAA §101, independent of payment default)
  const monthsLate = computeMonthsLate(
    input.assessmentYear,
    input.filingDate,
    effectiveFilingDueDate,
  );
  const grossLateFilingPenaltyKobo =
    monthsLate === 0
      ? 0
      : NTAA_2026_CONSTANTS.lateFilingFirstMonthKobo +
        (monthsLate - 1) * NTAA_2026_CONSTANTS.lateFilingSubsequentMonthKobo;
  const filingRemission = Math.min(
    grossLateFilingPenaltyKobo,
    clampNonNeg(input.filingPenaltyRemissionKobo),
  );
  const lateFilingPenaltyKobo = grossLateFilingPenaltyKobo - filingRemission;

  // Step 9 — Payment Default Penalty & Statutory Interest (NTAA §§49, 65–67, independent of filing)
  const paymentDefaultOccurred = isDateAfter(paymentAsOfDate, effectivePaymentDueDate);
  const paidByDeadline = clampNonNeg(input.paidPrincipalByDeadlineKobo);
  const unpaidPrincipalAtDefaultKobo = paymentDefaultOccurred
    ? Math.max(0, taxPrincipalDueKobo - paidByDeadline)
    : 0;

  const grossLatePaymentPenaltyKobo =
    unpaidPrincipalAtDefaultKobo > 0
      ? percentOfKobo(unpaidPrincipalAtDefaultKobo, NTAA_2026_CONSTANTS.latePaymentRatePercent)
      : 0;
  const paymentRemission = Math.min(
    grossLatePaymentPenaltyKobo,
    clampNonNeg(input.paymentPenaltyRemissionKobo),
  );
  const latePaymentPenaltyKobo = grossLatePaymentPenaltyKobo - paymentRemission;

  let interestStatus: StatutoryInterestStatus = "NOT_APPLICABLE";
  let grossStatutoryInterestKobo: Kobo | null = 0;
  let netStatutoryInterestKobo: Kobo | null = 0;

  if (unpaidPrincipalAtDefaultKobo > 0) {
    if (
      input.configuredStatutoryInterestKobo !== undefined &&
      input.configuredStatutoryInterestKobo !== null
    ) {
      interestStatus = "CALCULATED";
      grossStatutoryInterestKobo = clampNonNeg(input.configuredStatutoryInterestKobo);
      const interestRemission = Math.min(
        grossStatutoryInterestKobo,
        clampNonNeg(input.interestRemissionKobo),
      );
      netStatutoryInterestKobo = grossStatutoryInterestKobo - interestRemission;
    } else {
      // Section 9.2 / PIT-026: Never fabricate ₦0 interest when rate/spread schedule is missing
      interestStatus = "INTEREST_PENDING_POLICY";
      grossStatutoryInterestKobo = null;
      netStatutoryInterestKobo = null;
    }
  }

  // Step 10 — Separate Ledger Collectible Summary (never auto-net negative credits against penalties)
  const subsequentSettlements = clampNonNeg(input.subsequentPrincipalSettlementsKobo);
  const outstandingTaxPrincipalKobo = Math.max(
    0,
    taxPrincipalDueKobo - paidByDeadline - subsequentSettlements,
  );
  const totalStatutoryPenaltiesKobo = lateFilingPenaltyKobo + latePaymentPenaltyKobo;
  const knownCollectibleSubtotalKobo =
    outstandingTaxPrincipalKobo +
    totalStatutoryPenaltiesKobo +
    (netStatutoryInterestKobo ?? 0);

  return {
    regime: "NTAA_2025_2026",
    policyVersion: "2.0",
    assessmentYear: input.assessmentYear,
    returnAssessmentYear,
    statutoryDeadline,
    effectiveFilingDueDate,
    effectivePaymentDueDate,
    filingDate: input.filingDate,
    paymentAsOfDate,

    statutoryIncomeKobo,
    employmentTaxedAtSourceExcludedKobo,
    exemptMinimumWageEmploymentKobo,
    minimumWageExemptionEligible,
    exemptPensionGratuityKobo,
    cloDeclaredKobo,
    exemptCloKobo,
    chargeableCloGainKobo,
    taxableCloKobo: chargeableCloGainKobo,
    taxableEarnedIncomeKobo,

    totalFiiExcludedKobo,
    governmentBondExemptKobo,
    annuityExcludedKobo,
    taxableAnnuityKobo,
    taxableUnearnedIncomeKobo,
    totalExemptAndFinalTaxExcludedKobo,

    otherChargeableGainsKobo,
    declaredCapitalGainsKobo,

    grossIncomeKobo,
    netAdjustmentsKobo,
    totalIncomeKobo,

    otherEligibleDeductionsKobo,
    existingReliefsKobo: otherEligibleDeductionsKobo,
    consolidatedReliefAllowanceKobo: 0,
    rentEvidenceStatus,
    eligibleAnnualRentKobo,
    rentReliefQualified,
    rentReliefKobo,
    totalEligibleDeductionsKobo,
    chargeableIncomeKobo,
    taxableIncomeKobo: chargeableIncomeKobo,

    bands,
    computedTaxLiabilityKobo,

    whtCreditsKobo,
    taxAfterWhtKobo,
    otherRemittancesKobo,
    totalAdmittedCreditsKobo,
    netAssessmentBalanceKobo,
    finalTaxPayableKobo: netAssessmentBalanceKobo,
    taxPrincipalDueKobo,
    creditPositionKobo,
    balancePosition,

    monthsLate,
    grossLateFilingPenaltyKobo,
    lateFilingPenaltyKobo,

    paymentDefaultOccurred,
    unpaidPrincipalAtDefaultKobo,
    grossLatePaymentPenaltyKobo,
    latePaymentPenaltyKobo,
    interestStatus,
    grossStatutoryInterestKobo,
    netStatutoryInterestKobo,

    outstandingTaxPrincipalKobo,
    totalStatutoryPenaltiesKobo,
    knownCollectibleSubtotalKobo,
    totalBillPayableKobo: knownCollectibleSubtotalKobo,
  };
}
