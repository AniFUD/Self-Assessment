import { type Kobo, percentOfKobo, ratioHalfUpKobo, sumKobo } from "@/lib/money";

/**
 * Primary project calculation contract:
 * NTAA 2025 / NTA 2025 — 2026 Personal Income Tax Policy & Calculation Specification
 * (Revision 2.4 — excludes annuities as final-tax unearned income alongside dividends
 * and short-term securities interest, supports multiple Employment Income entries each
 * requiring Employer Name + Payslip upload, and computes Tax Charge & Tax Due).
 */
export const NTAA_2026_POLICY = {
  sourceDocument: "NTAA 2025 / NTA 2025 — 2026 PIT Policy & Calculation Specification (Rev 2.4)",
  version: "2.4",
  revisionDate: "2027-01-01",
  effectiveDate: "2026-01-01",
} as const;

export const NTAA_2026_CONSTANTS = {
  regime: "NTAA_2025_2026" as const,
  policyVersion: NTAA_2026_POLICY.version,
  zeroRateThresholdKobo: 800_000 * 100,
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
  readonly upperBoundKobo: Kobo | null; // null = unbounded
  readonly ratePercent: number;
}

export const NTA_2025_PROGRESSIVE_BANDS: readonly TaxBandBracket[] = [
  { bandNumber: 1, label: "₦0 – ₦800,000", widthKobo: 800_000 * 100, upperBoundKobo: 800_000 * 100, ratePercent: 0 },
  { bandNumber: 2, label: "Above ₦800,000 – ₦3,000,000", widthKobo: 2_200_000 * 100, upperBoundKobo: 3_000_000 * 100, ratePercent: 15 },
  { bandNumber: 3, label: "Above ₦3,000,000 – ₦12,000,000", widthKobo: 9_000_000 * 100, upperBoundKobo: 12_000_000 * 100, ratePercent: 18 },
  { bandNumber: 4, label: "Above ₦12,000,000 – ₦25,000,000", widthKobo: 13_000_000 * 100, upperBoundKobo: 25_000_000 * 100, ratePercent: 21 },
  { bandNumber: 5, label: "Above ₦25,000,000 – ₦50,000,000", widthKobo: 25_000_000 * 100, upperBoundKobo: 50_000_000 * 100, ratePercent: 23 },
  { bandNumber: 6, label: "Above ₦50,000,000", widthKobo: null, upperBoundKobo: null, ratePercent: 25 },
];

export type BalancePosition = "POSITIVE_LIABILITY" | "NEGATIVE_CREDIT" | "NIL_BALANCE";

export type RentEvidenceStatus =
  | "NOT_CLAIMED"
  | "PENDING_REVIEW"
  | "ADMITTED_FULL"
  | "ADMITTED_PARTIAL"
  | "REJECTED";

export type StatutoryInterestStatus =
  | "NOT_APPLICABLE"
  | "CALCULATED"
  | "INTEREST_POLICY_REQUIRED";

export type EmploymentEvidenceStatus = "NOT_DECLARED" | "VERIFIED" | "EVIDENCE_REQUIRED";

export interface EmploymentDisclosureInput {
  amountKobo: Kobo;
  employerName: string;
  payslipDocumentName: string | null;
}

export interface RentReliefInput {
  isTenant: boolean;
  /** Total rent paid by the claimant (or total tenancy rent before tenantSharePercent). */
  declaredAnnualRentKobo: Kobo;
  receiptUploaded: boolean;
  receiptValidated: boolean;
  receiptAmountKobo: Kobo;
  /** Optional explicit lifecycle status (derived automatically if omitted). */
  evidenceStatus?: RentEvidenceStatus;
  /** Number of eligible tenancy months falling in the relevant income year (capped at 12, default 12). */
  eligibleMonthsInYear?: number;
  /** Total months covered by the rent payment (default 12). */
  totalMonthsCovered?: number;
  /** Claimant's share of tenancy rent as integer percentage 0..100 (default 100). */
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
  /** Optional statutory payment due date ISO string (defaults to (Y+1)-03-31, independent of filing extension). */
  statutoryPaymentDueDate?: string;
  /** Optional direct effective payment due date override (legacy alias when approvedPaymentExtensionDate is not used). */
  effectivePaymentDueDate?: string;
  /** Optional approved payment extension date under NTAA s. 49(6); if missed, default reverts to statutoryPaymentDueDate. */
  approvedPaymentExtensionDate?: string | null;

  // Step 1 — Employment (Included in Total Income with Deemed PAYE Deduction under Rev 2.2), Business, Retirement & CLO
  employmentIncomeKobo: Kobo;
  /** Optional structured employment lines with mandatory employerName + payslipDocumentName (Rev 2.2). */
  employmentDisclosures?: readonly EmploymentDisclosureInput[];
  otherEarnedIncomeExclCloKobo: Kobo;
  /** Qualifying statutory pension/gratuity under NTA s. 163(1)(i) — excluded from ordinary PIT. */
  exemptPensionGratuityKobo?: Kobo;
  cloDeclaredKobo: Kobo;

  // Step 2 — Investment & Other Income
  /** Nigerian company dividends with qualifying final tax (NTAA s. 51(3)). */
  dividendsKobo: Kobo;
  /** Short-term securities interest with qualifying final tax (NTAA s. 51(5)). */
  shortTermSecuritiesInterestKobo: Kobo;
  /** Qualifying corporate bond interest with final tax (NTAA s. 51(5)). */
  corporateBondInterestFinalTaxKobo?: Kobo;
  /** Qualifying Federal/State Government bond income — exempt under NTA s. 163(1)(n). */
  governmentBondExemptKobo?: Kobo;
  /** Other taxable securities/long-term interest. */
  longTermSecuritiesInterestKobo: Kobo;
  otherTaxableUnearnedKobo: Kobo;
  /** Annuity receipts — final-tax unearned income excluded from ordinary PIT base by default under Rev 2.4. */
  annuityKobo: Kobo;
  annuityExempt?: boolean;

  // Step 3 — Chargeable Gains (net statutory chargeable gains; CLO excess added once automatically)
  grossCapitalGainsKobo: Kobo;
  chargeableGainsDeductionKobo: Kobo;

  // Step 4 — Permitted Adjustments, Losses & Section 30 Eligible Personal Deductions (Pre-Tax)
  addBacksAndBalancingChargeKobo: Kobo;
  allowableAdjustmentsAndLossesKobo: Kobo;
  lifeAssuranceKobo: Kobo;
  nhisKobo: Kobo;
  npsStatutoryKobo: Kobo;
  npsVoluntaryKobo: Kobo;
  nhfKobo: Kobo;
  ownerOccupiedInterestKobo: Kobo;
  otherStatutoryDeductionsKobo: Kobo;
  /** Legacy CRA input is always ignored/zeroed under NTA 2025. */
  legacyCraIgnoredKobo?: Kobo;
  rentRelief: RentReliefInput;

  // Step 6 — Eligible Post-Tax Non-PAYE Credits (never include PAYE from excluded employment or final-tax WHT)
  whtCreditsKobo: Kobo;
  otherRemittancesKobo: Kobo;

  // Step 7 — Payment Ledger, Authorised Waivers (NTAA s. 66) & Statutory Interest (NTAA s. 65)
  paidPrincipalByDeadlineKobo?: Kobo;
  paidPrincipalByOriginalDueDateKobo?: Kobo;
  subsequentPrincipalSettlementsKobo?: Kobo;
  configuredStatutoryInterestKobo?: Kobo | null;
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
  isApplicableBand: boolean;
}

export interface Ntaa2026TaxResult {
  regime: "NTAA_2025_2026";
  policyRegimeId: "NTAA_2025_2026";
  policyVersion: typeof NTAA_2026_POLICY.version;
  assessmentYear: number;
  incomeYear: number;
  basisPeriodStart: string;
  basisPeriodEnd: string;
  returnAssessmentYear: number;
  statutoryDeadline: string;
  statutoryFilingDueDate: string;
  effectiveFilingDueDate: string;
  statutoryPaymentDueDate: string;
  approvedPaymentExtensionDate: string | null;
  paymentExtensionMissed: boolean;
  effectivePaymentDueDate: string;
  filingDate: string;
  paymentAsOfDate: string;

  // Step 1 & 2 — Disclosed, Employment (with Deemed PAYE), Exempt & Final-Tax Income
  declaredIncomeKobo: Kobo;
  disclosedEmploymentIncomeKobo: Kobo;
  exemptEmploymentIncomeKobo: Kobo;
  nonExemptEmploymentIncomeKobo: Kobo;
  assessableEmploymentIncomeKobo: Kobo;
  employmentEvidenceStatus: EmploymentEvidenceStatus;
  minimumWageExemptionEligible: boolean;
  exemptPensionGratuityKobo: Kobo;
  cloDeclaredKobo: Kobo;
  exemptCloKobo: Kobo;
  chargeableCloGainKobo: Kobo;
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

  // Step 4 — Total Assessable Non-Employment Income, Eligible Personal Deductions & Chargeable Income
  grossIncomeKobo: Kobo;
  netAdjustmentsKobo: Kobo;
  totalIncomeKobo: Kobo;
  otherEligibleDeductionsKobo: Kobo;
  existingReliefsKobo: Kobo;
  consolidatedReliefAllowanceKobo: 0;
  rentEvidenceStatus: RentEvidenceStatus;
  eligibleAnnualRentKobo: Kobo;
  rentReliefQualified: boolean;
  rentReliefKobo: Kobo;
  totalEligibleDeductionsKobo: Kobo;
  chargeableIncomeKobo: Kobo;
  taxableIncomeKobo: Kobo;

  // Step 5 — Tax Charge: max(0, ChargeableIncome - ₦800,000) × ApplicableBandRate (Rev 2.3)
  bands: readonly BandComputationLine[];
  applicableBandRatePercent: number;
  taxChargeKobo: Kobo;
  /** Alias for taxChargeKobo for backwards compatibility. */
  computedTaxLiabilityKobo: Kobo;

  // Step 6 — Deemed Employment Tax (PAYE), Eligible Post-Tax Non-PAYE Credits & Signed Tax Due (NO Zero Floor)
  deemedEmploymentTaxKobo: Kobo;
  whtCreditsKobo: Kobo;
  taxAfterWhtKobo: Kobo;
  otherRemittancesKobo: Kobo;
  totalAdmittedCreditsKobo: Kobo;
  taxDueKobo: Kobo;
  /** Aliases for taxDueKobo for backwards compatibility. */
  netAssessmentBalanceKobo: Kobo;
  finalTaxPayableKobo: Kobo;
  taxPrincipalDueKobo: Kobo;
  potentialCreditKobo: Kobo;
  creditPositionKobo: Kobo;
  balancePosition: BalancePosition;

  // Step 7.1 — Filing Compliance (NTAA s. 101, independent of payment default)
  monthsLate: number;
  grossLateFilingPenaltyKobo: Kobo;
  lateFilingPenaltyKobo: Kobo;

  // Step 7.2 & 7.3 — Payment Compliance & Statutory Interest (NTAA ss. 49, 65–67)
  paymentDefaultOccurred: boolean;
  unpaidPrincipalAtDefaultKobo: Kobo;
  grossLatePaymentPenaltyKobo: Kobo;
  latePaymentPenaltyKobo: Kobo;
  interestStatus: StatutoryInterestStatus;
  grossStatutoryInterestKobo: Kobo | null;
  netStatutoryInterestKobo: Kobo | null;

  // Step 7.4 — Ledger Collectible Summary
  outstandingTaxPrincipalKobo: Kobo;
  totalStatutoryPenaltiesKobo: Kobo;
  knownCollectibleSubtotalKobo: Kobo;
  finalCollectibleBalanceKobo: Kobo | null;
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
 * Computes months of continuing filing failure past effectiveFilingDueDate under NTAA s. 101.
 * For an ordinary 31 March (Y+1) deadline:
 * - On/before 31 Mar -> 0 months
 * - April 1–30 -> 1 month
 * - May 1–31 -> 2 months
 * - June 1–30 (e.g. 15 June) -> 3 months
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
  return d.day > dl.day ? calendarMonthDiff + 1 : calendarMonthDiff;
}

/**
 * Computes prorated and tenant-share-allocated eligible annual rent in exact integer kobo.
 * Uses a single unrounded BigInt fraction and caps annual eligible months at 12.
 */
export function computeEligibleAnnualRentKobo(rent: RentReliefInput): Kobo {
  if (!rent.isTenant || rent.declaredAnnualRentKobo <= 0) return 0;
  const totalMonths = Math.max(1, Math.trunc(rent.totalMonthsCovered ?? 12));
  const eligibleMonths = Math.min(
    12,
    totalMonths,
    Math.max(0, Math.trunc(rent.eligibleMonthsInYear ?? 12)),
  );
  const sharePercent = Math.min(100, Math.max(0, Math.trunc(rent.tenantSharePercent ?? 100)));
  if (eligibleMonths === 0 || sharePercent === 0) return 0;

  return ratioHalfUpKobo(
    Math.max(0, Math.trunc(rent.declaredAnnualRentKobo)),
    sharePercent * eligibleMonths,
    100 * totalMonths,
  );
}

export function resolveRentEvidenceStatus(rent: RentReliefInput): RentEvidenceStatus {
  if (!rent.isTenant || computeEligibleAnnualRentKobo(rent) <= 0) return "NOT_CLAIMED";
  if (rent.evidenceStatus) return rent.evidenceStatus;
  if (!rent.receiptUploaded || !rent.receiptValidated) return "PENDING_REVIEW";
  const allocated = computeEligibleAnnualRentKobo(rent);
  if (allocated <= 0) return "NOT_CLAIMED";
  if (rent.receiptAmountKobo >= allocated) return "ADMITTED_FULL";
  if (rent.receiptAmountKobo > 0) return "ADMITTED_PARTIAL";
  return "REJECTED";
}

export function isRentReliefQualified(rent: RentReliefInput): boolean {
  const status = resolveRentEvidenceStatus(rent);
  return status === "ADMITTED_FULL" || status === "ADMITTED_PARTIAL";
}

/**
 * Validates Rev 2.1 Employment Income disclosure requirements:
 * whenever Employment Income is selected, both Employer Name and Payslip Upload are mandatory.
 */
export function resolveEmploymentEvidenceStatus(
  disclosures: readonly EmploymentDisclosureInput[] | undefined,
  employmentIncomeKobo: Kobo,
): EmploymentEvidenceStatus {
  if (disclosures && disclosures.length > 0) {
    const anyMissing = disclosures.some(
      (d) => !d.employerName.trim() || !d.payslipDocumentName?.trim(),
    );
    return anyMissing ? "EVIDENCE_REQUIRED" : "VERIFIED";
  }
  return employmentIncomeKobo > 0 ? "VERIFIED" : "NOT_DECLARED";
}

/**
 * Resolves the single applicable PIT band rate for a given chargeable income under Rev 2.3.
 */
export function resolveApplicableBandRate(amountKobo: Kobo): {
  bandNumber: number;
  ratePercent: number;
} {
  const safe = Math.max(0, Math.trunc(amountKobo));
  for (const b of NTA_2025_PROGRESSIVE_BANDS) {
    if (b.upperBoundKobo === null || safe <= b.upperBoundKobo) {
      return { bandNumber: b.bandNumber, ratePercent: b.ratePercent };
    }
  }
  return { bandNumber: 6, ratePercent: 25 };
}

/**
 * Computes Rev 2.3 Tax Charge:
 * TaxCharge = max(0, ChargeableIncome - ₦800,000) × ApplicableBandRate,
 * using exact integer/BigInt ratio arithmetic rounded half-up to the nearest kobo.
 */
export function calculateTaxCharge(chargeableIncomeKobo: Kobo): {
  bands: readonly BandComputationLine[];
  applicableBandRatePercent: number;
  taxChargeKobo: Kobo;
} {
  const safe = Math.max(0, Math.trunc(chargeableIncomeKobo));
  const { bandNumber: activeBandNumber, ratePercent: applicableBandRatePercent } =
    resolveApplicableBandRate(safe);
  const taxableExcessKobo = Math.max(0, safe - NTAA_2026_CONSTANTS.zeroRateThresholdKobo);
  const taxChargeKobo =
    taxableExcessKobo > 0 && applicableBandRatePercent > 0
      ? ratioHalfUpKobo(taxableExcessKobo, applicableBandRatePercent, 100)
      : 0;

  const bands: BandComputationLine[] = NTA_2025_PROGRESSIVE_BANDS.map((b) => {
    const isApplicableBand = safe > 0 ? b.bandNumber === activeBandNumber : b.bandNumber === 1;
    return {
      bandNumber: b.bandNumber,
      label: b.label,
      ratePercent: b.ratePercent,
      taxableAmountKobo: isApplicableBand ? taxableExcessKobo : 0,
      taxKobo: isApplicableBand ? taxChargeKobo : 0,
      isApplicableBand,
    };
  });

  return { bands, applicableBandRatePercent, taxChargeKobo };
}

export function computeNtaa2026Tax(input: Ntaa2026TaxInput): Ntaa2026TaxResult {
  const clampNonNeg = (v: Kobo | undefined) =>
    v !== undefined && Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0;

  const returnAssessmentYear = input.assessmentYear + 1;
  const basisPeriodStart = `${input.assessmentYear}-01-01`;
  const basisPeriodEnd = `${input.assessmentYear}-12-31`;
  const statutoryDeadline = `${returnAssessmentYear}-03-31`;
  const effectiveFilingDueDate = input.effectiveFilingDueDate ?? statutoryDeadline;
  const statutoryPaymentDueDate = input.statutoryPaymentDueDate ?? statutoryDeadline;
  const approvedPaymentExtensionDate = input.approvedPaymentExtensionDate ?? null;
  const paymentAsOfDate = input.paymentAsOfDate ?? input.filingDate;

  // Step 1 — Employment (Rev 2.2: Included in Total Income with Deemed Employment Tax Deduction; exempt if ≤ ₦840k min wage), Business, Pension/Gratuity & CLO
  const disclosedEmploymentIncomeKobo =
    input.employmentDisclosures && input.employmentDisclosures.length > 0
      ? sumKobo(input.employmentDisclosures.map((d) => clampNonNeg(d.amountKobo)))
      : clampNonNeg(input.employmentIncomeKobo);
  const employmentEvidenceStatus = resolveEmploymentEvidenceStatus(
    input.employmentDisclosures,
    disclosedEmploymentIncomeKobo,
  );
  const minimumWageExemptionEligible =
    disclosedEmploymentIncomeKobo > 0 &&
    disclosedEmploymentIncomeKobo <= NTAA_2026_CONSTANTS.minimumWageAnnualCapKobo;
  const exemptEmploymentIncomeKobo = minimumWageExemptionEligible
    ? disclosedEmploymentIncomeKobo
    : 0;
  const nonExemptEmploymentIncomeKobo =
    disclosedEmploymentIncomeKobo - exemptEmploymentIncomeKobo;
  const deemedEmploymentTaxKobo =
    nonExemptEmploymentIncomeKobo > 0
      ? calculateTaxCharge(nonExemptEmploymentIncomeKobo).taxChargeKobo
      : 0;

  const otherEarnedKobo = clampNonNeg(input.otherEarnedIncomeExclCloKobo);
  const exemptPensionGratuityKobo = clampNonNeg(input.exemptPensionGratuityKobo);
  const cloDeclaredKobo = clampNonNeg(input.cloDeclaredKobo);

  // NTA ss. 50, 163(1)(l): CLO up to ₦50m exempt; excess is a Chargeable Gain (NOT earned income)
  const exemptCloKobo = Math.min(cloDeclaredKobo, NTAA_2026_CONSTANTS.cloExemptCapKobo);
  const chargeableCloGainKobo = Math.max(0, cloDeclaredKobo - NTAA_2026_CONSTANTS.cloExemptCapKobo);
  // Rev 2.2: Non-exempt Employment Income enters OrdinaryAssessableIncome / TotalIncome
  const taxableEarnedIncomeKobo = nonExemptEmploymentIncomeKobo + otherEarnedKobo;

  // Step 2 — Investment, Annuity & Final-Tax / Exempt Income
  const dividendsKobo = clampNonNeg(input.dividendsKobo);
  const shortTermKobo = clampNonNeg(input.shortTermSecuritiesInterestKobo);
  const corporateBondFinalTaxKobo = clampNonNeg(input.corporateBondInterestFinalTaxKobo);
  const governmentBondExemptKobo = clampNonNeg(input.governmentBondExemptKobo);
  const longTermKobo = clampNonNeg(input.longTermSecuritiesInterestKobo);
  const otherUnearnedKobo = clampNonNeg(input.otherTaxableUnearnedKobo);
  const annuityRawKobo = clampNonNeg(input.annuityKobo);

  // Rev 2.4: Annuities follow the same final-tax unearned-income exclusion rule as dividends & short-term securities interest
  const annuityExcludedKobo = input.annuityExempt === false ? 0 : annuityRawKobo;
  const taxableAnnuityKobo = input.annuityExempt === false ? annuityRawKobo : 0;

  const totalFiiExcludedKobo =
    dividendsKobo + shortTermKobo + corporateBondFinalTaxKobo + annuityExcludedKobo;
  const taxableUnearnedIncomeKobo = longTermKobo + otherUnearnedKobo + taxableAnnuityKobo;

  const totalExemptAndFinalTaxExcludedKobo = sumKobo([
    exemptEmploymentIncomeKobo,
    exemptPensionGratuityKobo,
    exemptCloKobo,
    totalFiiExcludedKobo,
    governmentBondExemptKobo,
  ]);

  // Step 3 — Chargeable Gains (includes chargeableCloGainKobo once)
  const otherChargeableGainsKobo = Math.max(
    0,
    clampNonNeg(input.grossCapitalGainsKobo) - clampNonNeg(input.chargeableGainsDeductionKobo),
  );
  const declaredCapitalGainsKobo = otherChargeableGainsKobo + chargeableCloGainKobo;

  // Step 4 — Total Assessable Non-Employment Income, Section 30 Eligible Personal Deductions & Chargeable Income
  const grossIncomeKobo =
    taxableEarnedIncomeKobo + taxableUnearnedIncomeKobo + declaredCapitalGainsKobo;
  const declaredIncomeKobo = grossIncomeKobo + totalExemptAndFinalTaxExcludedKobo;

  const netAdjustmentsKobo =
    clampNonNeg(input.addBacksAndBalancingChargeKobo) -
    clampNonNeg(input.allowableAdjustmentsAndLossesKobo);

  const totalIncomeKobo = Math.max(0, grossIncomeKobo + netAdjustmentsKobo);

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
  const chargeableIncomeKobo = Math.max(0, totalIncomeKobo - totalEligibleDeductionsKobo);

  // Step 5 — Tax Charge: max(0, ChargeableIncome - ₦800,000) × ApplicableBandRate (Rev 2.3)
  const { bands, applicableBandRatePercent, taxChargeKobo } =
    calculateTaxCharge(chargeableIncomeKobo);
  const computedTaxLiabilityKobo = taxChargeKobo;

  // Step 6 — Deemed Employment Tax (PAYE), Eligible Post-Tax Non-PAYE Credits & Signed Tax Due (NO Zero Floor)
  const whtCreditsKobo = clampNonNeg(input.whtCreditsKobo);
  const taxAfterWhtKobo = taxChargeKobo - deemedEmploymentTaxKobo - whtCreditsKobo;
  const otherRemittancesKobo = clampNonNeg(input.otherRemittancesKobo);
  const totalAdmittedCreditsKobo =
    deemedEmploymentTaxKobo + whtCreditsKobo + otherRemittancesKobo;

  const taxDueKobo = taxChargeKobo - totalAdmittedCreditsKobo;
  const netAssessmentBalanceKobo = taxDueKobo;
  const taxPrincipalDueKobo = Math.max(0, taxDueKobo);
  const potentialCreditKobo = Math.max(0, -taxDueKobo);

  const balancePosition: BalancePosition =
    taxDueKobo > 0
      ? "POSITIVE_LIABILITY"
      : taxDueKobo < 0
        ? "NEGATIVE_CREDIT"
        : "NIL_BALANCE";

  // Step 7.1 — Filing Compliance Penalty (NTAA s. 101, independent of payment default)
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

  // Step 7.2 & 7.3 — Payment Compliance & Statutory Interest (NTAA ss. 49, 65–67)
  const paidByDeadline = clampNonNeg(input.paidPrincipalByDeadlineKobo);
  const paidByOriginalDueDate =
    input.paidPrincipalByOriginalDueDateKobo !== undefined
      ? clampNonNeg(input.paidPrincipalByOriginalDueDateKobo)
      : paidByDeadline;

  let effectivePaymentDueDate =
    approvedPaymentExtensionDate ?? input.effectivePaymentDueDate ?? statutoryPaymentDueDate;
  let paymentExtensionMissed = false;
  let unpaidPrincipalAtDefaultKobo = 0;

  if (approvedPaymentExtensionDate) {
    const extensionPassed = isDateAfter(paymentAsOfDate, approvedPaymentExtensionDate);
    if (extensionPassed && taxPrincipalDueKobo > paidByDeadline) {
      paymentExtensionMissed = true;
      effectivePaymentDueDate = statutoryPaymentDueDate;
      unpaidPrincipalAtDefaultKobo = Math.max(0, taxPrincipalDueKobo - paidByOriginalDueDate);
    }
  } else {
    const paymentDeadlinePassed = isDateAfter(paymentAsOfDate, effectivePaymentDueDate);
    unpaidPrincipalAtDefaultKobo = paymentDeadlinePassed
      ? Math.max(0, taxPrincipalDueKobo - paidByDeadline)
      : 0;
  }

  const paymentDefaultOccurred = unpaidPrincipalAtDefaultKobo > 0;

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
      interestStatus = "INTEREST_POLICY_REQUIRED";
      grossStatutoryInterestKobo = null;
      netStatutoryInterestKobo = null;
    }
  }

  // Step 7.4 — Ledger Collectible Summary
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
  const finalCollectibleBalanceKobo =
    interestStatus === "INTEREST_POLICY_REQUIRED" ? null : knownCollectibleSubtotalKobo;

  return {
    regime: "NTAA_2025_2026",
    policyRegimeId: "NTAA_2025_2026",
    policyVersion: NTAA_2026_POLICY.version,
    assessmentYear: input.assessmentYear,
    incomeYear: input.assessmentYear,
    basisPeriodStart,
    basisPeriodEnd,
    returnAssessmentYear,
    statutoryDeadline,
    statutoryFilingDueDate: statutoryDeadline,
    effectiveFilingDueDate,
    statutoryPaymentDueDate,
    approvedPaymentExtensionDate,
    paymentExtensionMissed,
    effectivePaymentDueDate,
    filingDate: input.filingDate,
    paymentAsOfDate,

    declaredIncomeKobo,
    disclosedEmploymentIncomeKobo,
    exemptEmploymentIncomeKobo,
    nonExemptEmploymentIncomeKobo,
    assessableEmploymentIncomeKobo: nonExemptEmploymentIncomeKobo,
    employmentEvidenceStatus,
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
    applicableBandRatePercent,
    taxChargeKobo,
    computedTaxLiabilityKobo,

    deemedEmploymentTaxKobo,
    whtCreditsKobo,
    taxAfterWhtKobo,
    otherRemittancesKobo,
    totalAdmittedCreditsKobo,
    taxDueKobo,
    netAssessmentBalanceKobo,
    finalTaxPayableKobo: taxDueKobo,
    taxPrincipalDueKobo,
    potentialCreditKobo,
    creditPositionKobo: potentialCreditKobo,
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
    finalCollectibleBalanceKobo,
    totalBillPayableKobo: knownCollectibleSubtotalKobo,
  };
}
