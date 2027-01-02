import { describe, expect, it } from "vitest";
import {
  calculateWorkspaceNtaaTax,
  DEFAULT_ACCOMMODATION_STATE,
  DEFAULT_RELIEFS_STATE,
} from "@/features/returns/fixtures/returns-filing-fixture";
import { formatKobo, formatSignedNairaKobo, nairaToKobo, ratioHalfUpKobo } from "@/lib/money";
import {
  NTAA_2026_POLICY,
  computeEligibleAnnualRentKobo,
  computeMonthsLate,
  computeNtaa2026Tax,
  type Ntaa2026TaxInput,
} from "@/features/returns/lib/ntaa-2026-engine";

function baseInput(overrides: Partial<Ntaa2026TaxInput> = {}): Ntaa2026TaxInput {
  return {
    assessmentYear: 2026,
    filingDate: "2027-03-31",
    employmentIncomeKobo: 0,
    otherEarnedIncomeExclCloKobo: 0,
    exemptPensionGratuityKobo: 0,
    cloDeclaredKobo: 0,
    dividendsKobo: 0,
    shortTermSecuritiesInterestKobo: 0,
    corporateBondInterestFinalTaxKobo: 0,
    governmentBondExemptKobo: 0,
    longTermSecuritiesInterestKobo: 0,
    otherTaxableUnearnedKobo: 0,
    annuityKobo: 0,
    grossCapitalGainsKobo: 0,
    chargeableGainsDeductionKobo: 0,
    addBacksAndBalancingChargeKobo: 0,
    allowableAdjustmentsAndLossesKobo: 0,
    lifeAssuranceKobo: 0,
    nhisKobo: 0,
    npsStatutoryKobo: 0,
    npsVoluntaryKobo: 0,
    nhfKobo: 0,
    ownerOccupiedInterestKobo: 0,
    otherStatutoryDeductionsKobo: 0,
    whtCreditsKobo: 0,
    otherRemittancesKobo: 0,
    rentRelief: {
      isTenant: false,
      declaredAnnualRentKobo: 0,
      receiptUploaded: false,
      receiptValidated: false,
      receiptAmountKobo: 0,
    },
    ...overrides,
  };
}

describe("Exact integer-kobo arithmetic & NTAA 2025/2026 Rev 2.4 Tax Charge Band Boundaries (PIT-001..PIT-011, PIT-019, PIT-040)", () => {
  it("matches Revision 2.4 policy metadata and exact half-up ratio rounding", () => {
    expect(NTAA_2026_POLICY.version).toBe("2.4");
    expect(nairaToKobo("1,250,000.50")).toBe(125_000_050);
    expect(nairaToKobo("10.005")).toBe(1_001);
    expect(ratioHalfUpKobo(1, 15, 100)).toBe(0);
    expect(ratioHalfUpKobo(100, 15, 100)).toBe(15);
    expect(formatSignedNairaKobo(-120_750_000)).toBe("-₦ 1,207,500.00");
    expect(formatKobo(174_658_750)).toBe("1,746,587.50");
  });

  const BAND_BOUNDARIES: readonly [string, string][] = [
    ["0.00", "0.00"],
    ["800,000.00", "0.00"],
    ["800,000.10", "0.02"], // PIT-041: exact rational 1.5 kobo rounded half-up to ₦0.02
    ["800,001.00", "0.15"],
    ["840,000.00", "6,000.00"], // PIT-019: non-employment chargeable income ₦840,000 -> ₦6,000 Tax Charge
    ["3,000,000.00", "330,000.00"],
    ["3,000,001.00", "396,000.18"], // PIT-004: (3,000,001 - 800,000) * 18%
    ["12,000,000.00", "2,016,000.00"], // PIT-005: (12,000,000 - 800,000) * 18%
    ["12,000,001.00", "2,352,000.21"], // PIT-006: (12,000,001 - 800,000) * 21%
    ["25,000,000.00", "5,082,000.00"], // PIT-007: (25,000,000 - 800,000) * 21%
    ["25,000,001.00", "5,566,000.23"], // PIT-008: (25,000,001 - 800,000) * 23%
    ["50,000,000.00", "11,316,000.00"], // PIT-009: (50,000,000 - 800,000) * 23%
    ["50,000,001.00", "12,300,000.25"], // PIT-010: (50,000,001 - 800,000) * 25%
    ["60,000,000.00", "14,800,000.00"], // PIT-011: (60,000,000 - 800,000) * 25%
  ];

  it.each(BAND_BOUNDARIES)(
    "computes exact Tax Charge for non-employment chargeable income ₦%s -> ₦%s",
    (chargeableStr, expectedTaxChargeStr) => {
      const res = computeNtaa2026Tax(
        baseInput({
          otherEarnedIncomeExclCloKobo: nairaToKobo(chargeableStr),
        }),
      );
      expect(formatKobo(res.chargeableIncomeKobo)).toBe(chargeableStr);
      expect(formatKobo(res.taxChargeKobo)).toBe(expectedTaxChargeStr);
      expect(formatKobo(res.taxDueKobo)).toBe(expectedTaxChargeStr);
    },
  );
});

describe("NTAA 2025 / NTA 2025 Rev 2.4 Worked Scenarios (0, A–E) & Acceptance Cases (PIT-012..PIT-046)", () => {
  it("Scenario 0 (PIT-043..PIT-046) — Single & Multiple Employment entries, combined with Business Profit, and per-entry evidence validation", () => {
    // PIT-043: Single ₦1M Employment -> Tax Charge ₦30,000, Deemed PAYE ₦30,000, Tax Due ₦0
    const standalone = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(1_000_000),
            employerName: "Acme Nigeria Ltd",
            payslipDocumentName: "payslip_acme.pdf",
          },
        ],
      }),
    );
    expect(standalone.employmentEvidenceStatus).toBe("VERIFIED");
    expect(standalone.totalIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(standalone.chargeableIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(standalone.applicableBandRatePercent).toBe(15);
    expect(standalone.taxChargeKobo).toBe(nairaToKobo(30_000));
    expect(standalone.deemedEmploymentTaxKobo).toBe(nairaToKobo(30_000));
    expect(standalone.taxDueKobo).toBe(0);
    expect(standalone.balancePosition).toBe("NIL_BALANCE");

    // PIT-045: Multiple employments (600k + 400k = 1,000,000) -> Aggregate Tax Charge ₦30k, Deemed ₦30k, Tax Due ₦0
    const multiEmp = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(600_000),
            employerName: "Acme Nigeria Ltd",
            payslipDocumentName: "payslip_acme.pdf",
          },
          {
            amountKobo: nairaToKobo(400_000),
            employerName: "Beta Logistics Ltd",
            payslipDocumentName: "payslip_beta.pdf",
          },
        ],
      }),
    );
    expect(multiEmp.employmentEvidenceStatus).toBe("VERIFIED");
    expect(multiEmp.disclosedEmploymentIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(multiEmp.totalIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(multiEmp.taxChargeKobo).toBe(nairaToKobo(30_000));
    expect(multiEmp.deemedEmploymentTaxKobo).toBe(nairaToKobo(30_000));
    expect(multiEmp.taxDueKobo).toBe(0);
    expect(multiEmp.balancePosition).toBe("NIL_BALANCE");

    // PIT-046: Multiple employments where Employer B is missing payslip -> EVIDENCE_REQUIRED
    const multiEmpMissing = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(600_000),
            employerName: "Acme Nigeria Ltd",
            payslipDocumentName: "payslip_acme.pdf",
          },
          {
            amountKobo: nairaToKobo(400_000),
            employerName: "Beta Logistics Ltd",
            payslipDocumentName: null,
          },
        ],
      }),
    );
    expect(multiEmpMissing.employmentEvidenceStatus).toBe("EVIDENCE_REQUIRED");

    // PIT-044: ₦1M Employment + ₦2M business profit -> Total ₦3M, Tax Charge ₦330k, Deemed ₦30k, Tax Due ₦300k
    const combined = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(1_000_000),
            employerName: "Acme Nigeria Ltd",
            payslipDocumentName: "payslip_2026.pdf",
          },
        ],
        otherEarnedIncomeExclCloKobo: nairaToKobo(2_000_000),
      }),
    );
    expect(combined.totalIncomeKobo).toBe(nairaToKobo(3_000_000));
    expect(combined.chargeableIncomeKobo).toBe(nairaToKobo(3_000_000));
    expect(combined.taxChargeKobo).toBe(nairaToKobo(330_000));
    expect(combined.deemedEmploymentTaxKobo).toBe(nairaToKobo(30_000));
    expect(combined.taxDueKobo).toBe(nairaToKobo(300_000));
    expect(combined.balancePosition).toBe("POSITIVE_LIABILITY");
  });

  it("Scenario A & A1 (PIT-026) — ₦5M salary (₦756k Deemed Employment Tax) + ₦12.1M other, pre-tax rent relief", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-01-15",
        employmentIncomeKobo: nairaToKobo(5_000_000),
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(5_000_000),
            employerName: "Acme Nigeria Ltd",
            payslipDocumentName: "payslip_2026.pdf",
          },
        ],
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_100_000),
        lifeAssuranceKobo: nairaToKobo(1_000_000),
        nhisKobo: nairaToKobo(1_000_000),
        npsStatutoryKobo: nairaToKobo(400_000),
        nhfKobo: nairaToKobo(116_250),
        whtCreditsKobo: nairaToKobo(350_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(1_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
        },
      }),
    );

    expect(res.disclosedEmploymentIncomeKobo).toBe(nairaToKobo(5_000_000));
    expect(res.nonExemptEmploymentIncomeKobo).toBe(nairaToKobo(5_000_000));
    expect(res.deemedEmploymentTaxKobo).toBe(nairaToKobo(756_000));
    expect(res.employmentEvidenceStatus).toBe("VERIFIED");
    expect(res.declaredIncomeKobo).toBe(nairaToKobo(17_100_000));
    expect(res.totalIncomeKobo).toBe(nairaToKobo(17_100_000));
    expect(res.otherEligibleDeductionsKobo).toBe(nairaToKobo(2_516_250));
    expect(res.rentReliefKobo).toBe(nairaToKobo(200_000));
    expect(res.consolidatedReliefAllowanceKobo).toBe(0);
    expect(res.chargeableIncomeKobo).toBe(nairaToKobo(14_383_750));
    expect(res.applicableBandRatePercent).toBe(21);
    expect(res.taxChargeKobo).toBe(nairaToKobo(2_852_587.5));
    expect(res.taxDueKobo).toBe(nairaToKobo(1_746_587.5));
    expect(res.balancePosition).toBe("POSITIVE_LIABILITY");

    // Alternative A1: ₦100,000 non-taxable gift removed
    const resA1 = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        lifeAssuranceKobo: nairaToKobo(1_000_000),
        nhisKobo: nairaToKobo(1_000_000),
        npsStatutoryKobo: nairaToKobo(400_000),
        nhfKobo: nairaToKobo(116_250),
        whtCreditsKobo: nairaToKobo(350_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(1_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
        },
      }),
    );
    expect(resA1.chargeableIncomeKobo).toBe(nairaToKobo(14_283_750));
    expect(resA1.taxChargeKobo).toBe(nairaToKobo(2_831_587.5));
    expect(resA1.taxDueKobo).toBe(nairaToKobo(1_725_587.5));
  });

  it("Scenario B (PIT-020, PIT-023, PIT-027) — ₦15M salary (₦2.982M Deemed Tax), CLO gain + final-tax annuity excluded + capped rent", () => {
    const resB = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(15_000_000),
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(15_000_000),
            employerName: "Zenith Holdings Plc",
            payslipDocumentName: "zenith_payslip.pdf",
          },
        ],
        cloDeclaredKobo: nairaToKobo(60_000_000),
        dividendsKobo: nairaToKobo(2_000_000),
        shortTermSecuritiesInterestKobo: nairaToKobo(1_500_000),
        longTermSecuritiesInterestKobo: nairaToKobo(1_200_000),
        otherTaxableUnearnedKobo: nairaToKobo(800_000),
        annuityKobo: nairaToKobo(500_000),
        grossCapitalGainsKobo: nairaToKobo(3_000_000),
        npsStatutoryKobo: nairaToKobo(1_200_000),
        nhfKobo: nairaToKobo(375_000),
        nhisKobo: nairaToKobo(225_000),
        lifeAssuranceKobo: nairaToKobo(200_000),
        whtCreditsKobo: nairaToKobo(900_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(3_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(3_000_000),
        },
      }),
    );

    expect(resB.disclosedEmploymentIncomeKobo).toBe(nairaToKobo(15_000_000));
    expect(resB.deemedEmploymentTaxKobo).toBe(nairaToKobo(2_982_000));
    expect(resB.exemptCloKobo).toBe(nairaToKobo(50_000_000));
    expect(resB.chargeableCloGainKobo).toBe(nairaToKobo(10_000_000));
    expect(resB.declaredCapitalGainsKobo).toBe(nairaToKobo(13_000_000));
    expect(resB.annuityExcludedKobo).toBe(nairaToKobo(500_000));
    expect(resB.taxableAnnuityKobo).toBe(0);
    expect(resB.totalFiiExcludedKobo).toBe(nairaToKobo(4_000_000));
    expect(resB.totalIncomeKobo).toBe(nairaToKobo(30_000_000));
    expect(resB.rentReliefKobo).toBe(nairaToKobo(500_000));
    expect(resB.chargeableIncomeKobo).toBe(nairaToKobo(27_500_000));
    expect(resB.applicableBandRatePercent).toBe(23);
    expect(resB.taxChargeKobo).toBe(nairaToKobo(6_141_000));
    expect(resB.taxDueKobo).toBe(nairaToKobo(2_259_000));
  });

  it("Scenario C (PIT-029) — Negative Signed Balance + Separate s. 101 Filing Penalty (non-employment)", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        otherEarnedIncomeExclCloKobo: nairaToKobo(3_000_000),
        lifeAssuranceKobo: nairaToKobo(250_000),
        whtCreditsKobo: nairaToKobo(1_500_000),
      }),
    );

    expect(res.chargeableIncomeKobo).toBe(nairaToKobo(2_750_000));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(292_500));
    expect(res.netAssessmentBalanceKobo).toBe(-nairaToKobo(1_207_500));
    expect(res.taxPrincipalDueKobo).toBe(0);
    expect(res.potentialCreditKobo).toBe(nairaToKobo(1_207_500));
    expect(res.balancePosition).toBe("NEGATIVE_CREDIT");
    expect(res.monthsLate).toBe(3);
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(0);
    expect(res.interestStatus).toBe("NOT_APPLICABLE");
    expect(res.knownCollectibleSubtotalKobo).toBe(nairaToKobo(200_000));
    expect(res.finalCollectibleBalanceKobo).toBe(nairaToKobo(200_000));
  });

  it("Scenario D (PIT-030, PIT-036) — Positive Tax Due, Late Filing + Payment Penalty + INTEREST_POLICY_REQUIRED", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
      }),
    );

    expect(res.taxChargeKobo).toBe(nairaToKobo(2_016_000));
    expect(res.taxDueKobo).toBe(nairaToKobo(2_016_000));
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(nairaToKobo(201_600));
    expect(res.interestStatus).toBe("INTEREST_POLICY_REQUIRED");
    expect(res.netStatutoryInterestKobo).toBeNull();
    expect(res.knownCollectibleSubtotalKobo).toBe(nairaToKobo(2_417_600));
    expect(res.finalCollectibleBalanceKobo).toBeNull();
  });

  it("Scenario E (PIT-017, PIT-018, PIT-043) — Minimum-Wage Employment Exemption, Mixed Non-Employment & Mandatory Evidence", () => {
    // PIT-017: ₦840k employment with Employer Name + Payslip -> Exempt ₦840k, ₦0 PIT (NIL_BALANCE)
    const resE = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(840_000),
            employerName: "Lagos Works Ltd",
            payslipDocumentName: "payslip.jpg",
          },
        ],
      }),
    );
    expect(resE.disclosedEmploymentIncomeKobo).toBe(nairaToKobo(840_000));
    expect(resE.exemptEmploymentIncomeKobo).toBe(nairaToKobo(840_000));
    expect(resE.nonExemptEmploymentIncomeKobo).toBe(0);
    expect(resE.deemedEmploymentTaxKobo).toBe(0);
    expect(resE.employmentEvidenceStatus).toBe("VERIFIED");
    expect(resE.totalIncomeKobo).toBe(0);
    expect(resE.computedTaxLiabilityKobo).toBe(0);
    expect(resE.balancePosition).toBe("NIL_BALANCE");

    // PIT-018: Same employee + ₦1M ordinary non-employment income -> PIT ₦30,000
    const resMixed = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(840_000),
            employerName: "Lagos Works Ltd",
            payslipDocumentName: "payslip.pdf",
          },
        ],
        otherEarnedIncomeExclCloKobo: nairaToKobo(1_000_000),
      }),
    );
    expect(resMixed.chargeableIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(resMixed.computedTaxLiabilityKobo).toBe(nairaToKobo(30_000));
    expect(resMixed.netAssessmentBalanceKobo).toBe(nairaToKobo(30_000));

    // PIT-043: Missing employerName or payslipDocument -> EVIDENCE_REQUIRED
    const missingEvidence = computeNtaa2026Tax(
      baseInput({
        employmentDisclosures: [
          {
            amountKobo: nairaToKobo(10_000_000),
            employerName: "",
            payslipDocumentName: null,
          },
        ],
      }),
    );
    expect(missingEvidence.employmentEvidenceStatus).toBe("EVIDENCE_REQUIRED");
  });

  it("covers PIT-012..PIT-015, PIT-021, PIT-022, PIT-025", () => {
    // PIT-012: Non-employment gross 5m, other deductions 400k, rent 1m -> relief 200k, chargeable 4.4m, Tax Charge 648,000
    const pit012 = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(5_000_000),
        npsStatutoryKobo: nairaToKobo(400_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(1_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
        },
      }),
    );
    expect(pit012.rentReliefKobo).toBe(nairaToKobo(200_000));
    expect(pit012.chargeableIncomeKobo).toBe(nairaToKobo(4_400_000));
    expect(pit012.taxChargeKobo).toBe(nairaToKobo(648_000));
    expect(pit012.taxDueKobo).toBe(nairaToKobo(648_000));

    // PIT-013: Rent 2.5m / 2,500,001 / 3m capped at 500k
    for (const rentVal of [2_500_000, 2_500_001, 3_000_000]) {
      const r = computeNtaa2026Tax(
        baseInput({
          otherEarnedIncomeExclCloKobo: nairaToKobo(5_000_000),
          rentRelief: {
            isTenant: true,
            declaredAnnualRentKobo: nairaToKobo(rentVal),
            receiptUploaded: true,
            receiptValidated: true,
            receiptAmountKobo: nairaToKobo(rentVal),
          },
        }),
      );
      expect(r.rentReliefKobo).toBe(nairaToKobo(500_000));
    }

    // PIT-014: Rent 2m covering 24 months equally, 12 months in target year -> 1m eligible, 200k relief
    const pit014 = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(5_000_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(2_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(2_000_000),
          eligibleMonthsInYear: 12,
          totalMonthsCovered: 24,
        },
      }),
    );
    expect(pit014.eligibleAnnualRentKobo).toBe(nairaToKobo(1_000_000));
    expect(pit014.rentReliefKobo).toBe(nairaToKobo(200_000));

    // PIT-015: Joint rent 2m, 40% taxpayer share -> 800k eligible, 160k relief
    const pit015 = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(5_000_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(2_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(800_000),
          tenantSharePercent: 40,
        },
      }),
    );
    expect(pit015.eligibleAnnualRentKobo).toBe(nairaToKobo(800_000));
    expect(pit015.rentReliefKobo).toBe(nairaToKobo(160_000));

    // PIT-021 & PIT-022: Nigerian dividend + corporate bond final tax + PRA pension excluded
    const pit021 = computeNtaa2026Tax(
      baseInput({
        exemptPensionGratuityKobo: nairaToKobo(3_000_000),
        dividendsKobo: nairaToKobo(1_000_000),
        corporateBondInterestFinalTaxKobo: nairaToKobo(1_000_000),
        governmentBondExemptKobo: nairaToKobo(500_000),
        legacyCraIgnoredKobo: nairaToKobo(999_999),
      }),
    );
    expect(pit021.totalIncomeKobo).toBe(0);
    expect(pit021.computedTaxLiabilityKobo).toBe(0);
    expect(pit021.consolidatedReliefAllowanceKobo).toBe(0);
    expect(pit021.totalExemptAndFinalTaxExcludedKobo).toBe(nairaToKobo(5_500_000));

    // PIT-025: Total assessable income 100k, eligible personal deductions 120k -> chargeable = 0, PIT = 0, no credit
    const pit025 = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(100_000),
        lifeAssuranceKobo: nairaToKobo(120_000),
      }),
    );
    expect(pit025.chargeableIncomeKobo).toBe(0);
    expect(pit025.computedTaxLiabilityKobo).toBe(0);
    expect(pit025.netAssessmentBalanceKobo).toBe(0);
    expect(pit025.potentialCreditKobo).toBe(0);
  });

  it("covers PIT-031..PIT-035, PIT-038, PIT-039, PIT-042", () => {
    expect(computeMonthsLate(2026, "2027-03-31")).toBe(0);
    expect(computeMonthsLate(2026, "2027-04-01")).toBe(1);
    expect(computeMonthsLate(2026, "2027-05-01")).toBe(2);
    expect(computeMonthsLate(2026, "2027-06-15")).toBe(3);

    // PIT-032: Timely filing, principal unpaid at due date
    const pit032 = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-03-31",
        paymentAsOfDate: "2027-06-15",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
      }),
    );
    expect(pit032.lateFilingPenaltyKobo).toBe(0);
    expect(pit032.latePaymentPenaltyKobo).toBe(nairaToKobo(201_600));
    expect(pit032.interestStatus).toBe("INTEREST_POLICY_REQUIRED");

    // PIT-033 & PIT-042: Late filing, principal fully paid by due date
    const pit033 = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        paidPrincipalByDeadlineKobo: nairaToKobo(2_016_000),
      }),
    );
    expect(pit033.paymentDefaultOccurred).toBe(false);
    expect(pit033.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(pit033.latePaymentPenaltyKobo).toBe(0);
    expect(pit033.interestStatus).toBe("NOT_APPLICABLE");
    expect(pit033.finalCollectibleBalanceKobo).toBe(nairaToKobo(200_000));

    // PIT-034: 1m principal, 400k paid by due date -> 600k unpaid -> 60k penalty
    const pit034 = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-03-31",
        paymentAsOfDate: "2027-06-15",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        whtCreditsKobo: nairaToKobo(1_016_000),
        paidPrincipalByDeadlineKobo: nairaToKobo(400_000),
      }),
    );
    expect(pit034.taxPrincipalDueKobo).toBe(nairaToKobo(1_000_000));
    expect(pit034.unpaidPrincipalAtDefaultKobo).toBe(nairaToKobo(600_000));
    expect(pit034.latePaymentPenaltyKobo).toBe(nairaToKobo(60_000));

    // PIT-035: Approved payment extension missed -> default reverts to original due date under s. 49(6)
    const pit035 = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-03-31",
        paymentAsOfDate: "2027-05-10",
        approvedPaymentExtensionDate: "2027-04-30",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        paidPrincipalByDeadlineKobo: nairaToKobo(500_000),
        paidPrincipalByOriginalDueDateKobo: 0,
      }),
    );
    expect(pit035.paymentExtensionMissed).toBe(true);
    expect(pit035.effectivePaymentDueDate).toBe("2027-03-31");
    expect(pit035.unpaidPrincipalAtDefaultKobo).toBe(nairaToKobo(2_016_000));
    expect(pit035.latePaymentPenaltyKobo).toBe(nairaToKobo(201_600));

    // PIT-038: Authorized partial waiver leaves underlying signed Tax Due unchanged
    const pit038 = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        effectiveFilingDueDate: "2027-06-30",
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        paidPrincipalByDeadlineKobo: nairaToKobo(1_016_000),
        paymentPenaltyRemissionKobo: nairaToKobo(40_000),
      }),
    );
    expect(pit038.lateFilingPenaltyKobo).toBe(0);
    expect(pit038.grossLatePaymentPenaltyKobo).toBe(nairaToKobo(100_000));
    expect(pit038.latePaymentPenaltyKobo).toBe(nairaToKobo(60_000));
    expect(pit038.outstandingTaxPrincipalKobo).toBe(nairaToKobo(1_000_000));

    // PIT-039: Deterministic recalculation
    const snapshot = baseInput({
      filingDate: "2027-06-15",
      otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
      whtCreditsKobo: nairaToKobo(250_000),
    });
    expect(computeNtaa2026Tax(snapshot)).toEqual(computeNtaa2026Tax(snapshot));
  });
});

describe("NTAA 2026 Rev 2.4 edge-case regressions", () => {
  const multiYearRent = {
    isTenant: true,
    declaredAnnualRentKobo: nairaToKobo(2_000_000),
    receiptUploaded: true,
    receiptValidated: true,
    receiptAmountKobo: nairaToKobo(2_000_000),
    totalMonthsCovered: 24,
  };

  it.each([undefined, 24])("caps annual rent allocation at 12 months (input %s)", (months) => {
    expect(computeEligibleAnnualRentKobo({ ...multiYearRent, eligibleMonthsInYear: months })).toBe(
      nairaToKobo(1_000_000),
    );
  });

  it.each([{ eligibleMonthsInYear: 0 }, { tenantSharePercent: 0 }, { isTenant: false }])(
    "rejects ineligible rent even with a stale ADMITTED_FULL status: %j",
    (overrides) => {
      const result = computeNtaa2026Tax(
        baseInput({
          rentRelief: { ...multiYearRent, evidenceStatus: "ADMITTED_FULL", ...overrides },
        }),
      );
      expect(result.rentReliefQualified).toBe(false);
      expect(result.rentReliefKobo).toBe(0);
    },
  );

  it.each([{ eligibleMonthsInYear: "0" }, { tenantSharePercent: "0" }])(
    "preserves explicit zero rent allocation in workspace calculation: %j",
    (overrides) => {
      const result = calculateWorkspaceNtaaTax({
        year: "2026",
        filingDate: "2027-03-31",
        entries: [],
        reliefs: DEFAULT_RELIEFS_STATE,
        accommodation: {
          ...DEFAULT_ACCOMMODATION_STATE,
          ownershipType: "Tenant",
          declaredAnnualRent: "1000000",
          rentReceiptFileName: "receipt.pdf",
          rentReceiptValidated: true,
          rentReceiptAmount: "1000000",
          ...overrides,
        },
      });
      expect(result.rentReliefKobo).toBe(0);
      expect(result.rentReliefQualified).toBe(false);
    },
  );

  it("preserves payment default and 10% penalty after a subsequent settlement", () => {
    const result = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        filingDate: "2027-06-15",
        subsequentPrincipalSettlementsKobo: nairaToKobo(2_016_000),
      }),
    );
    expect(result.paymentDefaultOccurred).toBe(true);
    expect(result.outstandingTaxPrincipalKobo).toBe(0);
    expect(result.latePaymentPenaltyKobo).toBe(nairaToKobo(201_600));
  });
});
