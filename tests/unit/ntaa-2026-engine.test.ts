import { describe, expect, it } from "vitest";
import {
  formatKobo,
  formatSignedNairaKobo,
  nairaToKobo,
  percentOfKobo,
} from "@/lib/money";
import {
  computeMonthsLate,
  computeNtaa2026Tax,
  type Ntaa2026TaxInput,
} from "@/features/returns/lib/ntaa-2026-engine";

function blankInput(overrides: Partial<Ntaa2026TaxInput> = {}): Ntaa2026TaxInput {
  return {
    assessmentYear: 2026,
    filingDate: "2026-12-31",
    employmentIncomeKobo: 0,
    otherEarnedIncomeExclCloKobo: 0,
    cloDeclaredKobo: 0,
    dividendsKobo: 0,
    shortTermSecuritiesInterestKobo: 0,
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

describe("integer kobo money helpers", () => {
  it("converts Naira strings/numbers to exact integer kobo with half-up rounding", () => {
    expect(nairaToKobo("17,100,000.00")).toBe(1_710_000_000);
    expect(nairaToKobo("542,587.50")).toBe(54_258_750);
    expect(nairaToKobo("-1,207,500.00")).toBe(-120_750_000);
    expect(nairaToKobo("10.005")).toBe(1001);
    expect(percentOfKobo(258_375_000, 21)).toBe(54_258_750);
    expect(formatKobo(-120_750_000)).toBe("-1,207,500.00");
    expect(formatSignedNairaKobo(-120_750_000)).toBe("-₦ 1,207,500.00");
  });
});

describe("NTAA 2025 / NTA 2025 — 2026 Worked Calculation Scenarios", () => {
  it("Scenario A — Standard 2026 Taxpayer Return (RET-2026-001, On-Time)", () => {
    const res = computeNtaa2026Tax(
      blankInput({
        filingDate: "2026-12-31",
        employmentIncomeKobo: nairaToKobo(5_000_000),
        otherEarnedIncomeExclCloKobo: nairaToKobo(12_000_000),
        otherTaxableUnearnedKobo: nairaToKobo(100_000),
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

    expect(res.grossIncomeKobo).toBe(nairaToKobo(17_100_000));
    expect(res.existingReliefsKobo).toBe(nairaToKobo(2_516_250));
    expect(res.consolidatedReliefAllowanceKobo).toBe(0);
    expect(res.taxableIncomeKobo).toBe(nairaToKobo(14_583_750));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(2_492_587.5));
    expect(res.taxAfterWhtKobo).toBe(nairaToKobo(2_142_587.5));
    expect(res.taxAfterOtherRemittanceKobo).toBe(nairaToKobo(1_892_587.5));
    expect(res.rentReliefQualified).toBe(true);
    expect(res.rentReliefKobo).toBe(nairaToKobo(200_000));
    expect(res.finalTaxPayableKobo).toBe(nairaToKobo(1_692_587.5));
    expect(res.totalStatutoryPenaltiesKobo).toBe(0);
    expect(res.balancePosition).toBe("POSITIVE_PAYABLE");
  });

  it("Scenario B — High Earner with ₦60M CLO, FII Exclusions, Capital Gains & Capped Rent Relief", () => {
    const res = computeNtaa2026Tax(
      blankInput({
        employmentIncomeKobo: nairaToKobo(15_000_000),
        cloDeclaredKobo: nairaToKobo(60_000_000),
        dividendsKobo: nairaToKobo(2_000_000),
        shortTermSecuritiesInterestKobo: nairaToKobo(1_500_000),
        annuityKobo: nairaToKobo(500_000),
        longTermSecuritiesInterestKobo: nairaToKobo(1_200_000),
        otherTaxableUnearnedKobo: nairaToKobo(800_000),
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
      }),
    );

    expect(res.exemptCloKobo).toBe(nairaToKobo(50_000_000));
    expect(res.taxableCloKobo).toBe(nairaToKobo(10_000_000));
    expect(res.taxableEarnedIncomeKobo).toBe(nairaToKobo(25_000_000));
    expect(res.totalFiiExcludedKobo).toBe(nairaToKobo(3_500_000));
    expect(res.taxableUnearnedIncomeKobo).toBe(nairaToKobo(2_000_000));
    expect(res.grossIncomeKobo).toBe(nairaToKobo(30_000_000));
    expect(res.taxableIncomeKobo).toBe(nairaToKobo(28_000_000));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(5_370_000));
    expect(res.taxAfterWhtKobo).toBe(nairaToKobo(4_470_000));
    expect(res.taxAfterOtherRemittanceKobo).toBe(nairaToKobo(4_070_000));
    expect(res.rentReliefKobo).toBe(nairaToKobo(500_000));
    expect(res.finalTaxPayableKobo).toBe(nairaToKobo(3_570_000));
  });

  it("Scenario C — Negative Tax Liability (Credit Position) + 3-Month Late Filing", () => {
    const res = computeNtaa2026Tax(
      blankInput({
        filingDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(3_000_000),
        lifeAssuranceKobo: nairaToKobo(250_000),
        whtCreditsKobo: nairaToKobo(1_500_000),
      }),
    );

    expect(res.taxableIncomeKobo).toBe(nairaToKobo(2_750_000));
    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(292_500));
    expect(res.finalTaxPayableKobo).toBe(nairaToKobo(-1_207_500));
    expect(res.balancePosition).toBe("NEGATIVE_CREDIT");
    expect(res.monthsLate).toBe(3);
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(0);
    expect(res.totalStatutoryPenaltiesKobo).toBe(nairaToKobo(200_000));
    expect(res.totalBillPayableKobo).toBe(nairaToKobo(200_000));
  });

  it("Scenario D — Positive Tax Liability + 3-Month Late Filing", () => {
    const res = computeNtaa2026Tax(
      blankInput({
        filingDate: "2027-06-15",
        employmentIncomeKobo: nairaToKobo(12_000_000),
      }),
    );

    expect(res.computedTaxLiabilityKobo).toBe(nairaToKobo(1_950_000));
    expect(res.finalTaxPayableKobo).toBe(nairaToKobo(1_950_000));
    expect(res.monthsLate).toBe(3);
    expect(res.lateFilingPenaltyKobo).toBe(nairaToKobo(200_000));
    expect(res.latePaymentPenaltyKobo).toBe(nairaToKobo(195_000));
    expect(res.totalStatutoryPenaltiesKobo).toBe(nairaToKobo(395_000));
    expect(res.totalBillPayableKobo).toBe(nairaToKobo(2_345_000));
  });

  it("Scenario E — National Minimum Wage Employment Exemption", () => {
    const res = computeNtaa2026Tax(
      blankInput({
        employmentIncomeKobo: nairaToKobo(840_000),
      }),
    );

    expect(res.minimumWageExemptionEligible).toBe(true);
    expect(res.computedTaxLiabilityKobo).toBe(0);
    expect(res.finalTaxPayableKobo).toBe(0);
    expect(res.balancePosition).toBe("NIL_BALANCE");
  });

  it("invalidates Rent Relief when receipt amount mismatches declared annual rent or receipt is missing", () => {
    const mismatch = computeNtaa2026Tax(
      blankInput({
        employmentIncomeKobo: nairaToKobo(5_000_000),
        rentRelief: {
          isTenant: true,
          declaredAnnualRentKobo: nairaToKobo(1_200_000),
          receiptUploaded: true,
          receiptValidated: true,
          receiptAmountKobo: nairaToKobo(1_000_000),
        },
      }),
    );
    expect(mismatch.rentReliefQualified).toBe(false);
    expect(mismatch.rentReliefKobo).toBe(0);

    expect(computeMonthsLate(2026, "2027-03-31")).toBe(0);
    expect(computeMonthsLate(2026, "2027-04-01")).toBe(1);
    expect(computeMonthsLate(2026, "2027-05-01")).toBe(2);
  });
});
