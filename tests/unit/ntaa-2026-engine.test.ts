import { describe, expect, it } from "vitest";
import { formatKobo, formatSignedNairaKobo, nairaToKobo, ratioHalfUpKobo } from "@/lib/money";
import {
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

describe("Exact integer-kobo arithmetic & NTAA 2025/2026 Revised v2.0 Band Boundaries (Section 6.1)", () => {
  it("verifies exact half-up ratio rounding and signed formatting", () => {
    expect(nairaToKobo("1,250,000.50")).toBe(125_000_050);
    expect(nairaToKobo("10.005")).toBe(1_001);
    expect(ratioHalfUpKobo(1, 15, 100)).toBe(0);
    expect(ratioHalfUpKobo(100, 15, 100)).toBe(15);
    expect(formatSignedNairaKobo(-120_750_000)).toBe("-₦ 1,207,500.00");
    expect(formatKobo(185_058_750)).toBe("1,850,587.50");
  });

  const BAND_BOUNDARIES: readonly [string, string][] = [
    ["0.00", "0.00"],
    ["799,999.99", "0.00"],
    ["800,000.00", "0.00"],
    ["800,000.01", "0.00"],
    ["800,001.00", "0.15"],
    ["3,000,000.00", "330,000.00"],
    ["3,000,001.00", "330,000.18"],
    ["12,000,000.00", "1,950,000.00"],
    ["12,000,001.00", "1,950,000.21"],
    ["25,000,000.00", "4,680,000.00"],
    ["25,000,001.00", "4,680,000.23"],
    ["50,000,000.00", "10,430,000.00"],
    ["50,000,001.00", "10,430,000.25"],
    ["60,000,000.00", "12,930,000.00"],
  ];

  it.each(BAND_BOUNDARIES)(
    "computes exact PIT for chargeable income ₦%s -> ₦%s",
    (chargeableStr, expectedPitStr) => {
      // Use otherEarnedIncomeExclCloKobo so minimum-wage employment exemption doesn't interfere on <= ₦840k boundaries
      const res = computeNtaa2026Tax(
        baseInput({
          otherEarnedIncomeExclCloKobo: nairaToKobo(chargeableStr),
        }),
      );
      expect(formatKobo(res.chargeableIncomeKobo)).toBe(chargeableStr);
      expect(formatKobo(res.computedTaxLiabilityKobo)).toBe(expectedPitStr);
    },
  );
});

describe("NTAA 2025 / NTA 2025 Revised v2.0 Worked Scenarios (A–H)", () => {
  it("Scenario A & A1 (PIT-001) — Rent Relief deducted BEFORE graduated PIT bands", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_100_000), // 12M foreign + 100k taxable other
        lifeAssuranceKobo: nairaToKobo(1_000_000),
        nhisKobo: nairaToKobo(1_000_000),
        npsStatutoryKobo: nairaToKobo(400_000),
        nhfKobo: nairaToKobo(116_250),
        whtCreditsKobo: nairaToKobo(350_000),
        otherRemittancesKobo: nairaToKobo(250_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(1_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
        },
      }),
    );

    expect(res.totalIncomeKobo).toBe(nairaToKobo(17_100_000));
    expect(res.otherEligibleDeductionsKobo).toBe(nairaToKobo(2_516_250));
    expect(res.rentReliefQualified).toBe(true);
    expect(res.rentReliefKobo).toBe(nairaToKobo(200_000));
    expect(res.consolidatedReliefAllowanceKobo).toBe(0);
    expect(res.chargeableIncomeKobo).toBe(nairaToKobo(14_383_750));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo("2450587.50"));
    expect(res.netAssessmentBalanceKobo).toBe(nairaToKobo("1850587.50"));
    expect(res.taxPrincipalDueKobo).toBe(nairaToKobo("1850587.50"));
    expect(res.creditPositionKobo).toBe(0);
    expect(res.balancePosition).toBe("DEBIT_BALANCE");
    expect(res.lateFilingPenaltyKobo).toBe(0);
    expect(res.latePaymentPenaltyKobo).toBe(0);

    // Alternative A1: ₦100,000 removed as non-taxable receipt
    const resA1 = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        lifeAssuranceKobo: nairaToKobo(1_000_000),
        nhisKobo: nairaToKobo(1_000_000),
        npsStatutoryKobo: nairaToKobo(400_000),
        nhfKobo: nairaToKobo(116_250),
        whtCreditsKobo: nairaToKobo(350_000),
        otherRemittancesKobo: nairaToKobo(250_000),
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
    expect(resA1.computedTaxLiabilityKobo).toBe(nairaToKobo("2429587.50"));
    expect(resA1.netAssessmentBalanceKobo).toBe(nairaToKobo("1829587.50"));
  });

  it("Scenario B & B1 (PIT-002, PIT-003, PIT-012, PIT-015) — CLO excess in Chargeable Gains, Taxable Annuity, Capped Pre-Tax Rent", () => {
    const common = {
      employmentIncomeKobo: nairaToKobo(15_000_000),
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
      otherRemittancesKobo: nairaToKobo(400_000),
      rentRelief: {
        isTenant: true,
        declaredAnnualRentKobo: nairaToKobo(3_000_000),
        receiptUploaded: true,
        receiptValidated: true,
        receiptAmountKobo: nairaToKobo(3_000_000),
      },
    };

    const resB = computeNtaa2026Tax(baseInput(common));
    expect(resB.statutoryIncomeKobo).toBe(nairaToKobo(75_000_000)); // 15M salary + 60M declared CLO
    expect(resB.exemptCloKobo).toBe(nairaToKobo(50_000_000));
    expect(resB.chargeableCloGainKobo).toBe(nairaToKobo(10_000_000));
    expect(resB.taxableEarnedIncomeKobo).toBe(nairaToKobo(15_000_000)); // CLO excess NOT in earned income
    expect(resB.declaredCapitalGainsKobo).toBe(nairaToKobo(13_000_000)); // 10M CLO + 3M other
    expect(resB.totalFiiExcludedKobo).toBe(nairaToKobo(3_500_000));
    expect(resB.taxableUnearnedIncomeKobo).toBe(nairaToKobo(2_500_000)); // 1.2M + 0.8M + 0.5M taxable annuity
    expect(resB.totalIncomeKobo).toBe(nairaToKobo(30_500_000));
    expect(resB.rentReliefKobo).toBe(nairaToKobo(500_000));
    expect(resB.chargeableIncomeKobo).toBe(nairaToKobo(28_000_000));
    expect(resB.computedTaxLiabilityKobo).toBe(nairaToKobo(5_370_000));
    expect(resB.netAssessmentBalanceKobo).toBe(nairaToKobo(4_070_000));

    // Alternative B1: Legally exempt annuity
    const resB1 = computeNtaa2026Tax(baseInput({ ...common, annuityExempt: true }));
    expect(resB1.totalIncomeKobo).toBe(nairaToKobo(30_000_000));
    expect(resB1.chargeableIncomeKobo).toBe(nairaToKobo(27_500_000));
    expect(resB1.computedTaxLiabilityKobo).toBe(nairaToKobo(5_255_000));
    expect(resB1.netAssessmentBalanceKobo).toBe(nairaToKobo(3_955_000));
  });

  it("Scenario C (PIT-018, PIT-025, PIT-035) — Negative Core Assessment + Separate §101 Filing Penalty", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(3_000_000),
        lifeAssuranceKobo: nairaToKobo(250_000),
        whtCreditsKobo: nairaToKobo(1_500_000),
      }),
    );

    expect(res.chargeableIncomeKobo).toBe(nairaToKobo(2_750_000));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(292_500));
    expect(res.netAssessmentBalanceKobo).toBe(-nairaToKobo(1_207_500));
    expect(res.taxPrincipalDueKobo).toBe(0);
    expect(res.creditPositionKobo).toBe(nairaToKobo(1_207_500));
    expect(res.balancePosition).toBe("NEGATIVE_CREDIT");
    expect(res.monthsLate).toBe(3);
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(0);
    expect(res.interestStatus).toBe("NOT_APPLICABLE");
    // Credit is NOT automatically netted against the separate filing penalty
    expect(res.knownCollectibleSubtotalKobo).toBe(nairaToKobo(200_000));
  });

  it("Scenario D (PIT-024, PIT-026) — Positive Balance, Late Filing + Payment Penalty + INTEREST_PENDING_POLICY", () => {
    const res = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(12_000_000),
      }),
    );

    expect(res.netAssessmentBalanceKobo).toBe(nairaToKobo(1_950_000));
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(nairaToKobo(195_000));
    expect(res.interestStatus).toBe("INTEREST_PENDING_POLICY");
    expect(res.netStatutoryInterestKobo).toBeNull();
    expect(res.knownCollectibleSubtotalKobo).toBe(nairaToKobo(2_345_000));
  });

  it("Scenario E & PIT-016 / PIT-017 — Minimum-Wage Employment Exemption (Solo & Mixed Income)", () => {
    // Solo minimum-wage employee
    const resE = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(840_000),
      }),
    );
    expect(resE.minimumWageExemptionEligible).toBe(true);
    expect(resE.exemptMinimumWageEmploymentKobo).toBe(nairaToKobo(840_000));
    expect(resE.totalIncomeKobo).toBe(0);
    expect(resE.chargeableIncomeKobo).toBe(0);
    expect(resE.computedTaxLiabilityKobo).toBe(0);
    expect(resE.balancePosition).toBe("NIL_BALANCE");

    // PIT-017: Mixed income — qualifying minimum-wage salary + ₦1,000,000 net business income
    const resMixed = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(840_000),
        otherEarnedIncomeExclCloKobo: nairaToKobo(1_000_000),
      }),
    );
    expect(resMixed.minimumWageExemptionEligible).toBe(true);
    expect(resMixed.exemptMinimumWageEmploymentKobo).toBe(nairaToKobo(840_000));
    expect(resMixed.chargeableIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(resMixed.computedTaxLiabilityKobo).toBe(nairaToKobo(30_000));
    expect(resMixed.netAssessmentBalanceKobo).toBe(nairaToKobo(30_000));
  });

  it("Scenario F (PIT-010) — Rent Relief Alone Cannot Produce a Negative Balance or Refund", () => {
    const resF = computeNtaa2026Tax(
      baseInput({
        otherEarnedIncomeExclCloKobo: nairaToKobo(750_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(2_500_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(2_500_000),
        },
      }),
    );
    expect(resF.rentReliefKobo).toBe(nairaToKobo(500_000));
    expect(resF.chargeableIncomeKobo).toBe(nairaToKobo(250_000));
    expect(resF.computedTaxLiabilityKobo).toBe(0);
    expect(resF.netAssessmentBalanceKobo).toBe(0);
    expect(resF.creditPositionKobo).toBe(0);
    expect(resF.balancePosition).toBe("NIL_BALANCE");
  });

  it("Scenario G (PIT-022) & Scenario H (PIT-023) — Independent Filing vs Payment Default", () => {
    // Scenario G: Filed on deadline 31 Mar 2027, unpaid as of 15 Jun 2027
    const resG = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-03-31",
        paymentAsOfDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(12_000_000),
      }),
    );
    expect(resG.lateFilingPenaltyKobo).toBe(0);
    expect(resG.latePaymentPenaltyKobo).toBe(nairaToKobo(195_000));
    expect(resG.interestStatus).toBe("INTEREST_PENDING_POLICY");
    expect(resG.knownCollectibleSubtotalKobo).toBe(nairaToKobo(2_145_000));

    // Scenario H: Paid full ₦1.95M by 31 Mar 2027 deadline, filed late on 15 Jun 2027
    const resH = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(12_000_000),
        paidPrincipalByDeadlineKobo: nairaToKobo(1_950_000),
      }),
    );
    expect(resH.outstandingTaxPrincipalKobo).toBe(0);
    expect(resH.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(resH.latePaymentPenaltyKobo).toBe(0);
    expect(resH.interestStatus).toBe("NOT_APPLICABLE");
    expect(resH.knownCollectibleSubtotalKobo).toBe(nairaToKobo(200_000));
  });

  it("covers PIT-005, PIT-006, PIT-011, PIT-013, PIT-014, PIT-027, PIT-029, PIT-030, PIT-032", () => {
    // PIT-005: Multi-year rent proration (₦2M over 24 months -> 12 months in 2026 = ₦1M -> ₦200k relief)
    const multiYear = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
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
    expect(multiYear.eligibleAnnualRentKobo).toBe(nairaToKobo(1_000_000));
    expect(multiYear.rentReliefKobo).toBe(nairaToKobo(200_000));

    // PIT-006: Shared tenancy (₦2M shared 50% -> ₦1M -> ₦200k relief)
    const shared = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(2_000_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
          tenantSharePercent: 50,
        },
      }),
    );
    expect(shared.eligibleAnnualRentKobo).toBe(nairaToKobo(1_000_000));
    expect(shared.rentReliefKobo).toBe(nairaToKobo(200_000));

    // PIT-011, PIT-013, PIT-014, PIT-032: Qualifying Pension, Corporate Bond Final Tax, Gov Bond Exempt, Legacy CRA ignored
    const exemptRes = computeNtaa2026Tax(
      baseInput({
        exemptPensionGratuityKobo: nairaToKobo(3_000_000),
        corporateBondInterestFinalTaxKobo: nairaToKobo(1_000_000),
        governmentBondExemptKobo: nairaToKobo(500_000),
        legacyCraIgnoredKobo: nairaToKobo(999_999),
      }),
    );
    expect(exemptRes.totalIncomeKobo).toBe(0);
    expect(exemptRes.computedTaxLiabilityKobo).toBe(0);
    expect(exemptRes.consolidatedReliefAllowanceKobo).toBe(0);
    expect(exemptRes.totalExemptAndFinalTaxExcludedKobo).toBe(nairaToKobo(4_500_000));

    // PIT-027, PIT-029, PIT-030: Partial timely payment + Authorised filing extension only + Authorised penalty remission
    const extended = computeNtaa2026Tax(
      baseInput({
        filingDate: "2027-06-15",
        effectiveFilingDueDate: "2027-06-30", // Filing extended, payment still due 2027-03-31
        employmentIncomeKobo: nairaToKobo(12_000_000), // PIT = 1,950,000
        paidPrincipalByDeadlineKobo: nairaToKobo(950_000), // Unpaid principal = 1,000,000 -> 10% = 100,000
        paymentPenaltyRemissionKobo: nairaToKobo(40_000), // Net payment penalty = 60,000
      }),
    );
    expect(extended.lateFilingPenaltyKobo).toBe(0);
    expect(extended.unpaidPrincipalAtDefaultKobo).toBe(nairaToKobo(1_000_000));
    expect(extended.grossLatePaymentPenaltyKobo).toBe(nairaToKobo(100_000));
    expect(extended.latePaymentPenaltyKobo).toBe(nairaToKobo(60_000));
    expect(extended.outstandingTaxPrincipalKobo).toBe(nairaToKobo(1_000_000)); // Remission never reduces principal

    // Month-count boundary check
    expect(computeMonthsLate(2026, "2027-03-31")).toBe(0);
    expect(computeMonthsLate(2026, "2027-04-01")).toBe(1);
    expect(computeMonthsLate(2026, "2027-04-30")).toBe(1);
    expect(computeMonthsLate(2026, "2027-05-01")).toBe(2);
    expect(computeMonthsLate(2026, "2027-06-15")).toBe(3);

    // Employer PAYE deducted at source: included in Statutory Income, excluded from further PIT
    const payeSource = computeNtaa2026Tax(
      baseInput({
        employmentIncomeKobo: nairaToKobo(12_000_000),
        employmentTaxedAtSource: true,
        otherEarnedIncomeExclCloKobo: nairaToKobo(1_000_000),
      }),
    );
    expect(payeSource.statutoryIncomeKobo).toBe(nairaToKobo(13_000_000));
    expect(payeSource.employmentTaxedAtSourceExcludedKobo).toBe(nairaToKobo(12_000_000));
    expect(payeSource.totalIncomeKobo).toBe(nairaToKobo(1_000_000));
    expect(payeSource.computedTaxLiabilityKobo).toBe(nairaToKobo(30_000)); // Only the ₦1M non-employment income is taxed
  });
});
