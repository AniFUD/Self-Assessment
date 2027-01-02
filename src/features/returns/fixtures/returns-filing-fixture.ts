import { nairaToKobo, sumKobo } from "@/lib/money";
import {
  computeNtaa2026Tax,
  type Ntaa2026TaxResult,
} from "../lib/ntaa-2026-engine";
import type {
  AccommodationFormState,
  FilingStepDefinition,
  IncomeCategoryChip,
  IncomeEntryItem,
  IncomeGroupId,
  IncomeSubTabId,
  PilotFixtureMode,
  ReliefsFormState,
  TaxpayerJurisdictionState,
} from "../types";

export const FILING_YEARS = [
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
] as const;

export const SIRS_OPTIONS = [
  { value: "Lagos IRS (LIRS)", label: "Lagos IRS (LIRS)" },
  { value: "FCT-IRS (Abuja)", label: "FCT-IRS (Abuja)" },
  { value: "Rivers IRS (RIRS)", label: "Rivers IRS (RIRS)" },
  { value: "Ogun IRS (OGIRS)", label: "Ogun IRS (OGIRS)" },
  { value: "Kano IRS (KIRS)", label: "Kano IRS (KIRS)" },
  { value: "Oyo IRS (OyoSIRS)", label: "Oyo IRS (OyoSIRS)" },
] as const;

export const FILING_STEPS: readonly FilingStepDefinition[] = [
  { id: "income-statement", label: "Statement of Income (Gross Annual)" },
  { id: "accommodation", label: "Mandatory Accommodation Disclosure" },
  { id: "support-staff", label: "Support staff" },
  { id: "assets", label: "Assets" },
  { id: "reliefs", label: "Other Disclosure of Reliefs" },
];

export const INCOME_SUB_TABS: readonly { id: IncomeSubTabId; label: string }[] = [
  { id: "income", label: "INCOME" },
  { id: "deductions", label: "DEDUCTIONS" },
  { id: "adjustments", label: "ADJUSTMENTS" },
  { id: "withheld-taxes", label: "WITHHELD TAXES" },
  { id: "others", label: "OTHERS" },
];

export const TAB_GROUP_IDS: Record<IncomeSubTabId, readonly IncomeGroupId[]> = {
  income: ["earned", "unearned", "capital-gains"],
  deductions: ["fii-income", "other-deductions"],
  adjustments: ["adjustments"],
  "withheld-taxes": ["withheld-taxes"],
  others: ["prepayment", "direct-remittances"],
};

export const INCOME_GROUP_TITLES: Record<IncomeGroupId, string> = {
  earned: "EARNED INCOME",
  unearned: "UNEARNED INCOME",
  "capital-gains": "CAPITAL GAINS DECLARATIONS",
  "fii-income": "FII INCOME (AUTO-EXCLUDED FROM GROSS INCOME)",
  "other-deductions": "OTHER DEDUCTIONS",
  adjustments: "ADJUSTMENTS",
  "withheld-taxes": "WITHHELD TAXES",
  prepayment: "PREPAYMENT",
  "direct-remittances": "DIRECT REMITTANCES",
};

export const INCOME_CHIPS: readonly IncomeCategoryChip[] = [
  // INCOME — Earned Income
  { id: "trade-business", tabId: "income", groupId: "earned", label: "Trade business or profession", fieldLabel: "Trade Business or Profession" },
  { id: "employment", tabId: "income", groupId: "earned", label: "Employment", fieldLabel: "Employment" },
  { id: "consultancy", tabId: "income", groupId: "earned", label: "Consultancy/Profession Fees", fieldLabel: "Consultancy/Profession Fees" },
  { id: "foreign-income", tabId: "income", groupId: "earned", label: "Foreign Income", fieldLabel: "Foreign Income" },
  { id: "other-income", tabId: "income", groupId: "earned", label: "Other Income", fieldLabel: "Other Income", opensCustomModal: true },
  { id: "director-fees", tabId: "income", groupId: "earned", label: "Director Fees", fieldLabel: "Director Fees" },
  { id: "bik", tabId: "income", groupId: "earned", label: "Benefit in Kind (BIK)", fieldLabel: "Benefit in Kind (BIK)" },
  { id: "terminal-bonus", tabId: "income", groupId: "earned", label: "Terminal Bonus", fieldLabel: "Terminal Bonus" },
  { id: "contract", tabId: "income", groupId: "earned", label: "Contract", fieldLabel: "Contract" },
  { id: "pensions", tabId: "income", groupId: "earned", label: "Pensions", fieldLabel: "Pensions" },
  { id: "allowance", tabId: "income", groupId: "earned", label: "Allowance", fieldLabel: "Allowance" },
  { id: "profit-share", tabId: "income", groupId: "earned", label: "Profit Share", fieldLabel: "Profit Share" },
  { id: "commission", tabId: "income", groupId: "earned", label: "Commission", fieldLabel: "Commission" },
  { id: "games-winnings", tabId: "income", groupId: "earned", label: "Games and Winnings", fieldLabel: "Games and Winnings" },
  { id: "estate-income", tabId: "income", groupId: "earned", label: "Estate Income", fieldLabel: "Estate Income" },
  { id: "gratuity", tabId: "income", groupId: "earned", label: "Gratuity", fieldLabel: "Gratuity" },
  { id: "bonus", tabId: "income", groupId: "earned", label: "Bonus", fieldLabel: "Bonus" },
  { id: "compensation-loss", tabId: "income", groupId: "earned", label: "Compensation for Loss of Employment", fieldLabel: "Compensation for Loss of Employment" },
  { id: "honoraria", tabId: "income", groupId: "earned", label: "Honoraria", fieldLabel: "Honoraria" },
  { id: "grants", tabId: "income", groupId: "earned", label: "Grants", fieldLabel: "Grants" },
  { id: "prizes-awards", tabId: "income", groupId: "earned", label: "Prizes and Awards", fieldLabel: "Prizes and Awards" },

  // INCOME — Unearned Income (Distinguishes Final-Tax / Exempt vs Ordinarily Taxable)
  { id: "dividend", tabId: "income", groupId: "unearned", label: "Dividend", fieldLabel: "Dividend (Final Tax / FII)" },
  { id: "interest-short-term", tabId: "income", groupId: "unearned", label: "Interest on Short-Term Securities", fieldLabel: "Interest on Short-Term Securities (Final Tax)" },
  { id: "corporate-bond-interest", tabId: "income", groupId: "unearned", label: "Corporate Bond Interest", fieldLabel: "Corporate Bond Interest (Final Tax)" },
  { id: "government-bond-income", tabId: "income", groupId: "unearned", label: "Government Bond Income", fieldLabel: "Federal/State Government Bonds (Exempt)" },
  { id: "interest-long-term", tabId: "income", groupId: "unearned", label: "Interest on Long-Term Securities", fieldLabel: "Interest on Long-Term Securities" },
  { id: "interest", tabId: "income", groupId: "unearned", label: "Interest", fieldLabel: "Interest" },
  { id: "royalty", tabId: "income", groupId: "unearned", label: "Royalty", fieldLabel: "Royalty" },
  { id: "rent", tabId: "income", groupId: "unearned", label: "Rent", fieldLabel: "Rent" },
  { id: "annuities", tabId: "income", groupId: "unearned", label: "Annuities", fieldLabel: "Annuities (Final Tax)" },
  { id: "discounts", tabId: "income", groupId: "unearned", label: "Discounts", fieldLabel: "Discounts" },
  { id: "family-income", tabId: "income", groupId: "unearned", label: "Family Income", fieldLabel: "Family Income" },
  { id: "securities-income", tabId: "income", groupId: "unearned", label: "Income from securities", fieldLabel: "Income from securities" },

  // INCOME — Capital Gains Declarations
  { id: "capital-gains", tabId: "income", groupId: "capital-gains", label: "Capital Gains", fieldLabel: "Capital Gains" },
  { id: "money-instrument", tabId: "income", groupId: "capital-gains", label: "Disposal of Money Instrument", fieldLabel: "Disposal of Money Instrument" },
  { id: "digital-assets", tabId: "income", groupId: "capital-gains", label: "Digital/Virtual Assets", fieldLabel: "Digital/Virtual Assets" },
  { id: "chargeable-gains-deduction", tabId: "income", groupId: "capital-gains", label: "Chargeable Gains Deduction", fieldLabel: "Chargeable Gains Deduction" },

  // DEDUCTIONS (FII and Non-Taxable/Source-Taxed Incomes are auto-populated read-only from INCOME to prevent duplication)
  { id: "ded-other", tabId: "deductions", groupId: "other-deductions", label: "Other Deductions", fieldLabel: "Other Deductions" },

  // ADJUSTMENTS (Add-Backs & Balancing Charge vs Allowable Deductions, Balancing Allowances, Losses, Capital Allowance)
  { id: "adj-add-backs", tabId: "adjustments", groupId: "adjustments", label: "Add-Backs", fieldLabel: "Add-Backs" },
  { id: "adj-balancing-charge", tabId: "adjustments", groupId: "adjustments", label: "Balancing Charge", fieldLabel: "Balancing Charge" },
  { id: "adj-allowable-deductions", tabId: "adjustments", groupId: "adjustments", label: "Allowable Deductions", fieldLabel: "Allowable Deductions" },
  { id: "adj-balancing-allowances", tabId: "adjustments", groupId: "adjustments", label: "Balancing Allowances", fieldLabel: "Balancing Allowances" },
  { id: "adj-losses", tabId: "adjustments", groupId: "adjustments", label: "Losses", fieldLabel: "Losses" },
  { id: "adj-capital-allowance", tabId: "adjustments", groupId: "adjustments", label: "Capital Allowance", fieldLabel: "Capital Allowance" },

  // WITHHELD TAXES (Applied 1st in Step 6 post-tax sequence)
  { id: "wht-rent", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Rent", fieldLabel: "WHT on Rent" },
  { id: "wht-commission", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Commission", fieldLabel: "WHT on Commission" },
  { id: "wht-consultancy", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Consultancy/Professional Service", fieldLabel: "WHT on Consultancy/Professional Service" },
  { id: "wht-director", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Director Fee", fieldLabel: "WHT on Director Fee" },
  { id: "wht-contract", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Contract", fieldLabel: "WHT on Contract" },
  { id: "wht-others", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Others", fieldLabel: "WHT on Others" },
  { id: "wht-interest", tabId: "withheld-taxes", groupId: "withheld-taxes", label: "WHT on Interest", fieldLabel: "WHT on Interest" },

  // OTHERS (Non-PAYE Remittances & Credits — Deemed Employment Tax automatically accounts for PAYE under Rev 2.2)
  { id: "oth-double-tax", tabId: "others", groupId: "prepayment", label: "Double taxation Relief", fieldLabel: "Double taxation Relief" },
  { id: "oth-commonwealth", tabId: "others", groupId: "prepayment", label: "Commonwealth Income Tax", fieldLabel: "Commonwealth Income Tax" },
  { id: "oth-overpayments", tabId: "others", groupId: "prepayment", label: "Over Payments", fieldLabel: "Over Payments" },
  { id: "oth-bonus", tabId: "others", groupId: "prepayment", label: "Bonus", fieldLabel: "Bonus" },
  { id: "oth-payment-on-account", tabId: "others", groupId: "direct-remittances", label: "Payment on Account", fieldLabel: "Payment on Account" },
];

export const DEFAULT_ACCOMMODATION_STATE: AccommodationFormState = {
  address: "14 Oluwasuen Adehorns Street",
  accommodationType: "Flat",
  ownershipType: "Landlord",
  ownerName: "Hassan Adewale",
  ownerPayerId: "N-123456",
  ownerAddress: "14 Oluwasuen Adehorns Street",
  dateStarted: "01-01-2026",
  dateEnded: "01-02-2026",
  declaredAnnualRent: "",
  rentReceiptFileName: null,
  rentReceiptAmount: "",
  rentReceiptValidated: false,
  eligibleMonthsInYear: "12",
  totalMonthsCovered: "12",
  tenantSharePercent: "100",
};

export const DEFAULT_RELIEFS_STATE: ReliefsFormState = {
  companyName: "ABC Consulting",
  policyName: "New policy",
  lifeAssurancePremium: "",
  nhisContribution: "",
  npsStatutory: "",
  npsVoluntary: "",
  nhfContribution: "",
  ownerOccupiedInterest: "",
  otherStatutoryDeductions: "",
};

export const DEFAULT_TAXPAYER_JURISDICTION: TaxpayerJurisdictionState = {
  taxpayerId: "N-1234567890",
  relevantSirs: "Lagos IRS (LIRS)",
  filingDate: "2026-12-31",
};

export interface PilotFixtureState {
  year: string;
  expandedGroups: Record<IncomeGroupId, boolean>;
  entries: IncomeEntryItem[];
  addIncomeModalOpen: boolean;
  modalDraftName: string;
  modalDraftAmount: string;
  accommodation: AccommodationFormState;
  reliefs: ReliefsFormState;
  taxpayer: TaxpayerJurisdictionState;
}

const DEFAULT_OTHER_GROUPS: Pick<
  Record<IncomeGroupId, boolean>,
  | "fii-income"
  | "other-deductions"
  | "adjustments"
  | "withheld-taxes"
  | "prepayment"
  | "direct-remittances"
> = {
  "fii-income": true,
  "other-deductions": true,
  adjustments: true,
  "withheld-taxes": true,
  prepayment: true,
  "direct-remittances": true,
};

export function getPilotFixture(mode: PilotFixtureMode = "initial"): PilotFixtureState {
  if (mode === "entries") {
    return {
      year: "2026",
      expandedGroups: {
        earned: true,
        unearned: true,
        "capital-gains": true,
        ...DEFAULT_OTHER_GROUPS,
      },
      entries: [
        {
          id: "entry-trade-business",
          categoryId: "trade-business",
          tabId: "income",
          groupId: "earned",
          label: "Trade Business or Profession",
          amount: "750,000.00",
        },
        {
          id: "entry-compensation-loss",
          categoryId: "compensation-loss",
          tabId: "income",
          groupId: "earned",
          label: "Compensation for Loss of Employment",
          amount: "750,000.00",
        },
      ],
      addIncomeModalOpen: false,
      modalDraftName: "",
      modalDraftAmount: "",
      accommodation: DEFAULT_ACCOMMODATION_STATE,
      reliefs: DEFAULT_RELIEFS_STATE,
      taxpayer: DEFAULT_TAXPAYER_JURISDICTION,
    };
  }

  if (mode === "modal") {
    return {
      year: "2026",
      expandedGroups: {
        earned: true,
        unearned: true,
        "capital-gains": true,
        ...DEFAULT_OTHER_GROUPS,
      },
      entries: [
        {
          id: "entry-trade-business",
          categoryId: "trade-business",
          tabId: "income",
          groupId: "earned",
          label: "Trade Business or Profession",
          amount: "750,000.00",
        },
        {
          id: "entry-compensation-loss",
          categoryId: "compensation-loss",
          tabId: "income",
          groupId: "earned",
          label: "Compensation for Loss of Employment",
          amount: "750,000.00",
        },
      ],
      addIncomeModalOpen: true,
      modalDraftName: "Consulting Bonus",
      modalDraftAmount: "750,000.00",
      accommodation: DEFAULT_ACCOMMODATION_STATE,
      reliefs: DEFAULT_RELIEFS_STATE,
      taxpayer: DEFAULT_TAXPAYER_JURISDICTION,
    };
  }

  return {
    year: "2026",
    expandedGroups: {
      earned: true,
      unearned: false,
      "capital-gains": false,
      ...DEFAULT_OTHER_GROUPS,
    },
    entries: [],
    addIncomeModalOpen: false,
    modalDraftName: "",
    modalDraftAmount: "",
    accommodation: DEFAULT_ACCOMMODATION_STATE,
    reliefs: DEFAULT_RELIEFS_STATE,
    taxpayer: DEFAULT_TAXPAYER_JURISDICTION,
  };
}

/**
 * Maps live Returns Filing Workspace form state into the authoritative NTAA 2025/2026 engine.
 */
export function calculateWorkspaceNtaaTax(params: {
  year: string;
  filingDate: string;
  entries: readonly IncomeEntryItem[];
  accommodation: AccommodationFormState;
  reliefs: ReliefsFormState;
}): Ntaa2026TaxResult {
  const { year, filingDate, entries, accommodation, reliefs } = params;
  const assessmentYear = Number.parseInt(year, 10) || 2026;

  const byCategory = (catId: string) =>
    sumKobo(entries.filter((e) => e.categoryId === catId).map((e) => nairaToKobo(e.amount)));

  // Step 1 — Employment (Included in Total Income with Deemed PAYE Deduction under Rev 2.2), Pension/Gratuity & CLO
  const employmentEntries = entries.filter((e) => e.categoryId === "employment");
  const employmentIncomeKobo = sumKobo(employmentEntries.map((e) => nairaToKobo(e.amount)));
  const employmentDisclosures = employmentEntries.map((e) => ({
    amountKobo: nairaToKobo(e.amount),
    employerName: e.employerName ?? "",
    payslipDocumentName: e.payslipDocumentName ?? null,
  }));
  const cloDeclaredKobo = byCategory("compensation-loss");
  const exemptPensionGratuityKobo = byCategory("pensions") + byCategory("gratuity");
  const otherEarnedIncomeExclCloKobo = sumKobo(
    entries
      .filter(
        (e) =>
          e.tabId === "income" &&
          e.groupId === "earned" &&
          e.categoryId !== "employment" &&
          e.categoryId !== "compensation-loss" &&
          e.categoryId !== "pensions" &&
          e.categoryId !== "gratuity",
      )
      .map((e) => nairaToKobo(e.amount)),
  );

  // Step 2 — Unearned Income, Final-Tax FII, Exempt Gov Bonds & Taxable Annuity
  const dividendsKobo = byCategory("dividend");
  const shortTermSecuritiesInterestKobo = byCategory("interest-short-term");
  const corporateBondInterestFinalTaxKobo = byCategory("corporate-bond-interest");
  const governmentBondExemptKobo = byCategory("government-bond-income");
  const longTermSecuritiesInterestKobo = byCategory("interest-long-term");
  const annuityKobo = byCategory("annuities");
  const otherTaxableUnearnedKobo = sumKobo(
    entries
      .filter(
        (e) =>
          e.tabId === "income" &&
          e.groupId === "unearned" &&
          e.categoryId !== "dividend" &&
          e.categoryId !== "interest-short-term" &&
          e.categoryId !== "corporate-bond-interest" &&
          e.categoryId !== "government-bond-income" &&
          e.categoryId !== "interest-long-term" &&
          e.categoryId !== "annuities",
      )
      .map((e) => nairaToKobo(e.amount)),
  );

  // Step 3 — Chargeable Gains (CLO excess is added once inside computeNtaa2026Tax)
  const chargeableGainsDeductionKobo = byCategory("chargeable-gains-deduction");
  const grossCapitalGainsKobo = sumKobo(
    entries
      .filter(
        (e) =>
          e.tabId === "income" &&
          e.groupId === "capital-gains" &&
          e.categoryId !== "chargeable-gains-deduction",
      )
      .map((e) => nairaToKobo(e.amount)),
  );

  // Step 4 — Permitted Adjustments & Losses
  const addBacksAndBalancingChargeKobo =
    byCategory("adj-add-backs") + byCategory("adj-balancing-charge");
  const allowableAdjustmentsAndLossesKobo =
    byCategory("adj-allowable-deductions") +
    byCategory("adj-balancing-allowances") +
    byCategory("adj-losses") +
    byCategory("adj-capital-allowance");

  const otherTabDeductionsKobo = sumKobo(
    entries
      .filter((e) => e.tabId === "deductions" && e.groupId === "other-deductions")
      .map((e) => nairaToKobo(e.amount)),
  );

  // Step 6 — Eligible Post-Tax Non-PAYE Credits
  const whtCreditsKobo = sumKobo(
    entries.filter((e) => e.tabId === "withheld-taxes").map((e) => nairaToKobo(e.amount)),
  );
  const otherRemittancesKobo = sumKobo(
    entries
      .filter((e) => e.tabId === "others" && e.categoryId !== "oth-paye-credits")
      .map((e) => nairaToKobo(e.amount)),
  );

  const eligibleMonths = Number.parseInt(accommodation.eligibleMonthsInYear, 10);
  const totalMonths = Number.parseInt(accommodation.totalMonthsCovered, 10);
  const tenantShare = Number.parseInt(accommodation.tenantSharePercent, 10);

  return computeNtaa2026Tax({
    assessmentYear,
    filingDate,
    employmentIncomeKobo,
    employmentDisclosures,
    otherEarnedIncomeExclCloKobo,
    exemptPensionGratuityKobo,
    cloDeclaredKobo,
    dividendsKobo,
    shortTermSecuritiesInterestKobo,
    corporateBondInterestFinalTaxKobo,
    governmentBondExemptKobo,
    longTermSecuritiesInterestKobo,
    otherTaxableUnearnedKobo,
    annuityKobo,
    grossCapitalGainsKobo,
    chargeableGainsDeductionKobo,
    addBacksAndBalancingChargeKobo,
    allowableAdjustmentsAndLossesKobo,
    lifeAssuranceKobo: nairaToKobo(reliefs.lifeAssurancePremium),
    nhisKobo: nairaToKobo(reliefs.nhisContribution),
    npsStatutoryKobo: nairaToKobo(reliefs.npsStatutory),
    npsVoluntaryKobo: nairaToKobo(reliefs.npsVoluntary),
    nhfKobo: nairaToKobo(reliefs.nhfContribution),
    ownerOccupiedInterestKobo: nairaToKobo(reliefs.ownerOccupiedInterest),
    otherStatutoryDeductionsKobo:
      nairaToKobo(reliefs.otherStatutoryDeductions) + otherTabDeductionsKobo,
    whtCreditsKobo,
    otherRemittancesKobo,
    rentRelief: {
      isTenant: accommodation.ownershipType === "Tenant",
      declaredAnnualRentKobo: nairaToKobo(accommodation.declaredAnnualRent),
      receiptUploaded: Boolean(accommodation.rentReceiptFileName),
      receiptValidated: accommodation.rentReceiptValidated,
      receiptAmountKobo: nairaToKobo(accommodation.rentReceiptAmount),
      eligibleMonthsInYear: Number.isFinite(eligibleMonths) && eligibleMonths >= 0 ? eligibleMonths : 12,
      totalMonthsCovered: Number.isFinite(totalMonths) && totalMonths > 0 ? totalMonths : 12,
      tenantSharePercent: Number.isFinite(tenantShare) && tenantShare >= 0 ? tenantShare : 100,
    },
  });
}

export function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function parseCurrencyInput(raw: string): number | null {
  const cleaned = raw.replaceAll(",", "").trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}
