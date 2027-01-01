export type FilingStepId =
  | "income-statement"
  | "accommodation"
  | "support-staff"
  | "assets"
  | "reliefs";

export type IncomeSubTabId =
  | "income"
  | "deductions"
  | "adjustments"
  | "withheld-taxes"
  | "others";

export type IncomeGroupId =
  | "earned"
  | "unearned"
  | "capital-gains"
  | "fii-income"
  | "other-deductions"
  | "adjustments"
  | "withheld-taxes"
  | "prepayment"
  | "direct-remittances";

export type SubmissionOverlayState =
  | "none"
  | "processing"
  | "save-or-submit"
  | "confirm-submit"
  | "submitted";

export interface FilingStepDefinition {
  id: FilingStepId;
  label: string;
}

export interface IncomeCategoryChip {
  id: string;
  tabId: IncomeSubTabId;
  groupId: IncomeGroupId;
  label: string;
  fieldLabel: string;
  opensCustomModal?: boolean;
}

export interface IncomeEntryItem {
  id: string;
  categoryId: string;
  tabId: IncomeSubTabId;
  groupId: IncomeGroupId;
  label: string;
  amount: string;
  employerName?: string;
  supportingDocuments?: readonly string[];
}

export interface AccommodationFormState {
  address: string;
  accommodationType: string;
  ownershipType: "Landlord" | "Tenant" | "Owner-Occupied";
  ownerName: string;
  ownerPayerId: string;
  ownerAddress: string;
  dateStarted: string;
  dateEnded: string;
  declaredAnnualRent: string;
  rentReceiptFileName: string | null;
  rentReceiptAmount: string;
  rentReceiptValidated: boolean;
  eligibleMonthsInYear: string;
  totalMonthsCovered: string;
  tenantSharePercent: string;
}

export interface ReliefsFormState {
  companyName: string;
  policyName: string;
  lifeAssurancePremium: string;
  nhisContribution: string;
  npsStatutory: string;
  npsVoluntary: string;
  nhfContribution: string;
  ownerOccupiedInterest: string;
  otherStatutoryDeductions: string;
}

export interface TaxpayerJurisdictionState {
  taxpayerId: string;
  relevantSirs: string;
  filingDate: string;
}

export type PilotFixtureMode = "initial" | "entries" | "modal";
