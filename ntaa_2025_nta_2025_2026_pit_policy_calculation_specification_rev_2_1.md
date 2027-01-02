# NTAA 2025 / NTA 2025 — 2026 Personal Income Tax Policy & Calculation Specification

**Revision:** 2.1 — updated to exclude PAYE-taxed employment income from individual self-assessment tax due and require employer name + payslip upload

**Prepared:** 1 January 2027

**Effective tax regime:** 1 January 2026 (`NTAA_2025_2026`; preserve the existing identifier for compatibility)

**Example income reporting period:** 1 January–31 December 2026

**Example annual return year of assessment:** 2027 (statutory filing deadline: 31 March 2027, subject to a valid extension)

**Target implementation references:** `server/taxEngine.ts` and `shared/money.ts` (implementation not inspected)

**Currency:** Nigerian Naira (NGN, ₦)

**Status:** Revised engineering specification for tax-policy review and implementation; not evidence of production engine verification.

> This document supersedes the computational rules in Revision 2.0. It is intended for Buffalo's personal income tax and individual annual self-assessment workflows. Under this product workflow specification, **qualifying Employment Income is disclosed for completeness but excluded from the individual's self-assessment taxable base** on the basis that PAYE has already been deducted and remitted at source by the employer, and **Employer Name** plus a **Payslip document upload** are mandatory whenever Employment Income is selected. It does not cover corporate income tax, employer PAYE remittance penalties, or special tax regimes in full. The relevant tax authority's legally applicable policies, effective dates and signed-off interpretations take precedence over configuration assumptions. Do not deploy without tax-policy owner approval and automated regression verification.

## 1. Statutory & product policy overview

| Policy element | Corrected rule | Legal/policy basis | 
| ----- | ----- | ----- | 
| Individual annual returns | Taxable persons file prescribed returns, even where tax due is nil; applicable non-residents also file as required. Disclose all income sources, including PAYE-taxed employment income, exempt income and final-tax income. | NTAA ss. 13, 34; JRB §11 | 
| Employment income (PAYE-taxed at source) | **Not taxable in the individual self-assessment calculation.** Disclose employment income for reporting completeness, require **Employer Name** and **Payslip document upload** when selected, and exclude it from the ordinary self-assessment PIT base. Do **not** apply PAYE credits from excluded employment income against non-employment tax. *(Product workflow rule; requires tax-policy owner sign-off.)* | Product workflow policy; PAYE deduction-at-source framework | 
| Taxpayer identification and jurisdiction | Use the validated Tax ID and determine the competent authority under statutory jurisdiction/residency rules. Do not assume every taxpayer belongs to a SIRS. | NTAA registration and jurisdiction provisions; First Schedule | 
| Income period vs return year | Store the income/basis period separately from the annual return year, payroll tax year and policy effective date. | NTAA s. 13; NTA ss. 22–26; JRB §§9, 11; LIRS 2026 filing notice | 
| Consolidated Relief Allowance (CRA) | Not available under the 2026 NTA PIT regime. CRA = ₦0, not a tax credit. Older regimes must retain their own policies. | NTA s. 30 | 
| National minimum wage | Qualifying employment income at or below the applicable national minimum wage is exempt (and employment income is already excluded from self-assessment PIT under this workflow). Assess other non-employment income independently. The 2026 full-year reference is ₦70,000/month or ₦840,000 for 12 months. | NTA s. 163(1)(t); applicable minimum wage legislation | 
| Rent relief | Deduct 20% of eligible annual rent paid, capped at ₦500,000, from assessable non-employment income **before** calculating PIT. Never deduct it from tax payable. | NTA ss. 30–32; JRB §9 and Appendix 1 | 
| Compensation for loss of office (CLO) | Qualifying compensation up to ₦50 million is not a chargeable gain; the excess is a chargeable gain, not salary. Apply statutory deduction-at-source requirements to the excess. | NTA ss. 50, 163(1)(l); JRB §15 | 
| Exempt pension and gratuity | Pension, gratuity and retirement benefits granted in accordance with the Pension Reform Act are exempt. Other receipts require classification. | NTA s. 163(1)(i) | 
| Final-tax investment income | Include it in disclosure but exclude it from the ordinary PIT base only when final-tax conditions are satisfied. Final tax is not an ordinary PIT credit. | NTA s. 28(2)(b)(iv); NTAA s. 51 | 
| Progressive PIT rates | Six progressive bands from 0% to 25% apply to chargeable income after allowable deductions. | NTA s. 58 and Fourth Schedule | 
| Signed assessment balance | Preserve negative, zero and positive assessments. Refunds or set-offs require authority approval under the applicable process. | NTAA ss. 34(2), 55 | 
| Late filing | ₦100,000 for the first month of failure and ₦50,000 for each subsequent month of continuing failure, where s. 101 applies. | NTAA s. 101 | 
| Late payment | Independent from filing compliance. A 10% penalty applies to the applicable tax unpaid when due; interest also applies. | NTAA ss. 49, 65 | 
| Penalty/interest remission | Only authorized, documented waiver decisions may remit all or part of an assessed penalty or interest. | NTAA s. 66 | 
| False declarations | ₦1 million administrative penalty and statutory recovery of undercharged/unpaid tax or erroneous repayment as applicable; alternatively criminal sanctions on conviction as prescribed. Not an automatic calculator charge. | NTAA s. 124 | 

### 1.1 Period and regime selection

Keep these concepts distinct:

| Field | Example value | 
| ----- | ----- | 
| `basisPeriodStart` | 2026-01-01 | 
| `basisPeriodEnd` | 2026-12-31 | 
| `incomeYear` | 2026 | 
| `returnAssessmentYear` | 2027 | 
| `payrollTaxYear` (if relevant) | 2026 | 
| `policyRegimeId` | NTAA_2025_2026 | 
| `statutoryFilingDueDate` | 2027-03-31 | 
| `effectiveFilingDueDate` | statutory date or approved filing-extension date | 
| `statutoryPaymentDueDate` | resolved using the assessment type and applicable law | 
| `approvedPaymentExtensionDate` | nullable; separate from filing extension | 

For an ordinary annual individual return, 2025 income is reported in the 2026 return (due 31 March 2026), and 2026 income in the 2027 return (due 31 March 2027). The annual return year alone must **not** determine the substantive rates or eligibility of deductions. Determine the legally applicable basis period for each source, including business, disposal and transitional rules under the NTA. Never automatically recalculate historical assessments at new rates. Scenarios below assume a 2026 income period to which the new rates apply.

### 1.2 Calculation flow

```
flowchart TD
    A[Capture all declared income and source evidence] --> B[Resolve regime, basis period, residency and jurisdiction]
    B --> C[Classify assessable, PAYE-excluded employment, exempt, final-tax and unresolved income]
    C --> C1[Employment selected: require Employer Name & Payslip upload; exclude from PIT base]
    C --> D[Compute assessable business profits and chargeable gains]
    D --> E[Apply eligible losses and capital allowances]
    E --> F[Determine total income excluding PAYE-taxed employment income]
    F --> G[Deduct section 30 reliefs including verified rent relief]
    G --> H[Determine non-negative chargeable income]
    H --> I[Apply progressive PIT bands]
    I --> J[Apply eligible verified non-final WHT and other non-PAYE tax credits]
    J --> K[Preserve signed net assessment]
    K --> L[Resolve filing compliance independently]
    K --> M[Resolve outstanding payment obligations independently]
    L --> N[Separate penalties, interest and approved waivers]
    M --> N
    N --> O[Publish assessment, collectible balance and credit position]

```

## 2. Step-by-step computation policy and formulas

### Step 1 — Income capture, employment, business and CLO

Record every declared source including amount, source type, period, currency, payer/employer, jurisdiction, associated withholding and supporting evidence. Classify each line once. Preserve original declared amounts even if a line is excluded from ordinary tax.

| Source | Treatment | 
| ----- | ----- | 
| **Employment:** salary, allowances, bonus, commission, directors' emoluments, benefits-in-kind, terminal bonus | **Disclosed only — excluded from individual self-assessment PIT.** Because the employer deducts and remits PAYE at source, employment income does **not** enter `OrdinaryAssessableIncome` and does not generate self-assessment tax due. **Mandatory inputs when selected:** (1) `employerName` (legal name of employer) and (2) `payslipDocument` (uploaded payslip file evidencing employment and PAYE deduction at source). Tag as `TAXED_AT_SOURCE_EMPLOYMENT`. | 
| Trade, business, profession, consultancy, contracts, honoraria and profit share | Determine assessable profits, not automatically gross receipts. Apply allowable expenses, adjustments and partnership attribution as appropriate. | 
| Pensions, gratuities and retirement benefits | Exempt when qualifying under the Pension Reform Act; classify non-qualifying amounts under applicable rules. | 
| Foreign income | Determine residency, source, nature, treaty relief, eligible exemptions and foreign-tax credit rules. NTA s. 163(1)(s) provides an exemption for certain foreign-source dividend, interest, rent and royalty remitted through approved channels; do not apply that rule to all foreign business receipts. | 
| Grants, prizes, awards, winnings, estate/trust receipts, gifts, custom earned income | Establish the legal nature and assessability; a form label alone cannot prove that a receipt is taxable or exempt. Route unresolved items for review. | 

**Employment income validation rules:**

1. Whenever a user selects **Employment Income**, the UI and API **must** require:

   * **Employer Name** (`employerName`: non-empty string), and

   * **Payslip Upload** (`payslipDocument`: valid uploaded document, e.g., PDF/JPEG/PNG, linked to the employment line item).

2. If either `employerName` or `payslipDocument` is missing, block submission of the employment line item and flag `EVIDENCE_REQUIRED`.

3. Disclose `DisclosedEmploymentIncome` on the return summary for audit transparency, but set `AssessableEmploymentIncome = 0` so it does not reflect in the self-assessment tax due.

4. Because employment income is excluded from the self-assessment tax base, any PAYE shown on the payslip is **not** applied as a tax credit against non-employment income in Step 6.

**Minimum-wage employment:** Qualifying employment income at or below the national minimum wage (₦70,000/month or ₦840,000/year in 2026) is also disclosed with Employer Name and Payslip upload and results in ₦0 self-assessment tax. Any separate non-employment income is assessed independently.

**Compensation for loss of office:**

```
ExemptCLO = min(QualifyingCLO, 50_000_000)
ChargeableCLOGain = max(0, QualifyingCLO - 50_000_000)

```

Only qualifying compensation is eligible. The excess feeds the chargeable-gains schedule in Step 3 exactly once. Do not apply the threshold separately to instalments of the same claim; validate related payments and authority-approved aggregation. Record the payer's tax deducted/remitted at source, and determine whether it qualifies as a credit against the same assessment without duplication. See NTA s. 50 and JRB §15.

### Step 2 — Investment, other income and final-tax exclusions

| Category | Ordinary PIT treatment | 
| ----- | ----- | 
| Nigerian-company dividend on which prescribed tax has been deducted | Franked/final-tax income under NTAA s. 51(3); disclose, exclude from ordinary base and do not reuse final WHT as a credit. | 
| Short-term securities interest subject to deduction at source | Final-tax treatment for individuals under NTAA s. 51(5); disclose and exclude from ordinary base when conditions are met. | 
| Corporate bond interest subject to deduction at source | Same treatment under NTAA s. 51(5), even if instrument is long-term. | 
| Interest income from bonds issued by Nigerian federal or state government | Exempt under NTA s. 163(1)(n); distinguish from corporate bonds. | 
| Foreign dividend, interest, rent or royalty | Apply residency, specific exemptions including s. 163(1)(s), treaty and final-tax rules as applicable. Never auto-exclude solely because labelled dividend/interest. | 
| Other interest, royalties, rent received, securities income, discounts, family/estate income, other investment receipts | Include only the assessable amount after source-specific rules and exemptions; eligible non-final WHT may be credited if validated. | 
| Annuity receipts | Classify under relevant income/retirement rules; include taxable annuity receipts in ordinary income unless an exemption or final-tax rule is established. Not a blanket exclusion. | 
| Non-resident receipts | Route through applicable non-resident scope and final deduction rules, including NTAA s. 51(2), rather than reusing resident PIT assumptions. | 

Use mutually exclusive treatment tags such as `ORDINARY_ASSESSABLE`, `TAXED_AT_SOURCE_EMPLOYMENT`, `EXEMPT`, `FINAL_TAX`, `OUT_OF_SCOPE` and `REVIEW_REQUIRED`. A missing final-tax evidence record is not proof of exemption. Identify instruments and issuers, evidence of tax deducted and applicable legal basis; present unresolved claims to the tax officer and prevent silent finalization if material.

```
DisclosedEmploymentIncome = sum(all employment income lines with employerName + payslipDocument)
DisclosedInvestmentIncome = sum(all investment income lines)
OrdinaryInvestmentIncome = sum(assessable investment lines not exempt or final-tax)
FinalTaxIncome = sum(verified final-tax income lines)
ExemptIncome = sum(verified exempt income lines)

```

### Step 3 — Chargeable gains and disposal losses

Apply NTA Chapter Two Part VIII to each disposal of property, shares, money instruments, digital/virtual assets and other chargeable assets. Capture disposal date, consideration, qualifying acquisition and enhancement cost, incidental costs, currency, related-party status, exemptions and reinvestment evidence.

```
RawGainOrLoss = StatutoryDisposalConsideration - LegallyAllowableDisposalCosts
ChargeableGain = positive gain remaining after applicable exemption/reinvestment relief
CapitalGainsIncluded = sum(ChargeableGain for each disposal) + ChargeableCLOGain
EligibleDisposalLoss = separately tracked and applied only under lawful loss-offset rules

```

Apply applicable exemptions, including:

* Nigerian company share disposals under NTA s. 34(1)(a): aggregate proceeds **below ₦150 million** and gains not exceeding ₦10 million in any consecutive 12 months.

* Qualifying regulated securities lending and qualifying reinvestment in shares of Nigerian companies within the same year of assessment.

* Qualifying principal private residence and immediately adjoining non-commercial land, subject to the statutory limit and once-in-lifetime exemption (NTA s. 51).

* Compensation for personal injury/loss of office under s. 50.

* Other transaction-specific and asset-specific exemptions under Part VIII and s. 163.

Track disallowed and unused losses separately. Digital/virtual-asset losses may only offset profit or gains from digital/virtual assets (NTA s. 28(3)).

### Step 4 — Total income, adjustments and eligible deductions

Use the source-specific statutory computation before applying personal reliefs. Employment income taxed at source via PAYE is **excluded** from `OrdinaryAssessableIncome`.

```
AssessableBusinessProfit =
    AccountingProfit + StatutoryAddBacks + ApplicableBalancingCharges
    - AllowableSourceDeductions - ApplicableBalancingAllowances
    (subject to applicable source rules)

OrdinaryAssessableIncome =
    AssessableBusinessProfit
    + OrdinaryInvestmentIncome
    + OtherOrdinaryAssessableIncome
    + CapitalGainsIncluded
    (Note: PAYE-taxed Employment Income is disclosed separately and equals 0 here)

TotalIncome =
    OrdinaryAssessableIncome
    - EligibleLossDeduction
    - EligibleCapitalAllowance

```

**Section 30 eligible personal deductions (subject to prescribed claims/evidence):**

| Deduction | Eligible basis | 
| ----- | ----- | 
| National Housing Fund (NHF) | Actual qualifying contribution by the individual. | 
| National Health Insurance Scheme (NHIS) | Actual qualifying amount deducted/remitted. Not arbitrary private medical expenses. | 
| Pension (PRA / existing NPS field) | Actual qualifying statutory and eligible voluntary contributions paid/remitted under the Pension Reform Act. | 
| Owner-occupied residential housing loan interest | Legally qualifying interest component, not loan principal; not commercial/rental property interest claimed as personal relief. | 
| Life assurance / deferred annuity | Qualifying premium or annuity amount actually paid in the preceding year of assessment as prescribed by NTA s. 30(2)(a)(v), for self/spouse where applicable. | 
| Rent relief | Step 4.1 below. | 
| Other reliefs | Only a specific effective statutory entitlement approved by the authority; no free-text generic deduction. CRA is zero under this regime. | 

```
OtherEligiblePersonalDeductions =
    EligibleNHF + EligibleNHIS + EligiblePension
    + EligibleHousingLoanInterest + EligibleLifeAssuranceOrDeferredAnnuity
    + OtherExplicitlyAuthorizedPersonalDeductions

TotalEligiblePersonalDeductions =
    OtherEligiblePersonalDeductions + EligibleRentRelief

ChargeableIncome =
    max(0, TotalIncome - TotalEligiblePersonalDeductions)

```

The zero floor applies to the chargeable income used for the tax bands, not to the signed net assessment. Record unused personal deductions for audit; do not automatically convert them into credits, refunds or carry-forwards.

#### Step 4.1 — Rent relief validation and calculation

Rent relief is a **pre-tax income deduction** (NTA s. 30(2)(a)(vi)). It is not a post-tax credit.

```
EligibleAnnualRent = sum(verified rent attributable to the relevant year
                         and actually borne by this taxpayer)

EligibleRentRelief = min(0.20 × EligibleAnnualRent, 500_000)

```

Minimum required information under the JRB guidelines: legal tenant's name, actual rent paid, period covered, landlord's name and one of mobile number/Tax ID/NIN, and property address. Collect evidence of payments and validate against actual attributable rent (NTA ss. 31–32).

1. Claim only the taxpayer's actual eligible rent share. Exclude refundable deposits, agency fees, and unrelated charges.

2. Shared tenancy: allocate only each claimant's portion. Apply the ₦500,000 cap to the individual's total eligible claim for the relevant income year.

3. Multi-year rent payments: prorate the eligible rent to the period covered by the relevant year.

4. Prevent overlapping periods, duplicate receipts, duplicate claims and inconsistent allocations.

5. Only validated eligible amounts enter a finalized computation. A draft may display a clearly labelled estimate.

| Rent claim example | Eligible annual rent | Rent relief | 
| ----- | ----- | ----- | 
| ₦1m qualifying rent covering 2026 | ₦1,000,000 | ₦200,000 | 
| ₦3m qualifying rent covering 2026 | ₦3,000,000 | ₦500,000 | 
| ₦2m paid for Jan 2026–Dec 2027, equally attributable over 24 months | ₦1,000,000 for 2026 | ₦200,000 | 
| ₦2m annual shared rent, taxpayer pays a verified 40% | ₦800,000 | ₦160,000 | 
| No qualifying rent | ₦0 | ₦0 | 
| Evidence pending, none validated | ₦0 finalized; estimate may be shown | ₦0 finalized | 

### Step 5 — Progressive 2026 personal income tax bands

Apply the rates to **chargeable income**, not gross income.

| Band | Chargeable income interval | Width | Marginal rate | Maximum tax in band | Cumulative tax at upper limit | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| 1 | First ₦800,000 | ₦800,000 | 0% | ₦0 | ₦0 | 
| 2 | Above ₦800,000 to ₦3m | ₦2,200,000 | 15% | ₦330,000 | ₦330,000 | 
| 3 | Above ₦3m to ₦12m | ₦9,000,000 | 18% | ₦1,620,000 | ₦1,950,000 | 
| 4 | Above ₦12m to ₦25m | ₦13,000,000 | 21% | ₦2,730,000 | ₦4,680,000 | 
| 5 | Above ₦25m to ₦50m | ₦25,000,000 | 23% | ₦5,750,000 | ₦10,430,000 | 
| 6 | Above ₦50m | Unbounded | 25% | Unbounded | ₦10,430,000 + 25% × excess | 

```
For each band:
    bandTaxable = max(0, min(ChargeableIncome, UpperBound) - LowerBound)
    bandTax = bandTaxable × MarginalRate
    (for the final band, bandTaxable = max(0, ChargeableIncome - 50_000_000))

ComputedPIT = sum(bandTax for all six bands)

```

Equivalent piecewise formula for chargeable income C:

| C | ComputedPIT (₦), before credits | 
| ----- | ----- | 
| 0 ≤ C ≤ 800,000 | 0 | 
| 800,000 < C ≤ 3,000,000 | 0.15 × (C − 800,000) | 
| 3,000,000 < C ≤ 12,000,000 | 330,000 + 0.18 × (C − 3,000,000) | 
| 12,000,000 < C ≤ 25,000,000 | 1,950,000 + 0.21 × (C − 12,000,000) | 
| 25,000,000 < C ≤ 50,000,000 | 4,680,000 + 0.23 × (C − 25,000,000) | 
| C > 50,000,000 | 10,430,000 + 0.25 × (C − 50,000,000) | 

### Step 6 — Tax credits and signed net assessment

Credits reduce computed PIT, not chargeable income. Apply each eligible credit only once to the correct taxpayer, tax type, source and period.

```
EligibleCredits =
    VerifiedNonFinalWHT
    + OtherVerifiedNonPAYETaxRemittancesOrStatutoryCredits

NetAssessmentBalance = ComputedPIT - EligibleCredits
TaxPrincipalDue = max(0, NetAssessmentBalance)
PotentialCredit = max(0, -NetAssessmentBalance)

```

**Important:** Because Employment Income is excluded from `OrdinaryAssessableIncome` under this workflow, **PAYE deducted by an employer is not included in `EligibleCredits`**. Do not credit final WHT on excluded investment income or reuse offsets. Rent relief is absent from this step.

| Condition | Assessment status | Display | 
| ----- | ----- | ----- | 
| NetAssessmentBalance > 0 | `POSITIVE_LIABILITY` | Tax payable | 
| NetAssessmentBalance = 0 | `NIL_BALANCE` | No net PIT due | 
| NetAssessmentBalance < 0 | `NEGATIVE_CREDIT` | Potential refundable/set-off credit, subject to section 55 verification | 

Preserve the signed balance without flooring it when storing, previewing or presenting the assessment. Do not issue a negative payment demand. Any refund or set-off requires the relevant authority's audit/decision (NTAA s. 55).

### Step 7 — Filing penalties, payment penalties and interest

Filing compliance and payment compliance are separate. A nil/credit assessment (including a pure salary earner with ₦0 self-assessment tax due) may still attract filing penalties if the person was obliged to file.

#### 7.1 Filing compliance (NTAA s. 101)

For the ordinary 2026 income-period return, the statutory due date is 31 March 2027.

```
m = number of months in which filing failure continues,
    measured from the day after the effective filing due date
    through the valid filing date (or asOfDate if unfiled)

LateFilingPenalty =
    0                               if m = 0
    100_000 + 50_000 × (m - 1)       if m >= 1 and s.101 applies

```

#### 7.2 Payment compliance (NTAA ss. 49, 65)

```
UnpaidPrincipalAtDueDate =
    max(0, TaxPrincipalDue - PrincipalPaymentsAndApprovedOffsetsByDueDate)

LatePaymentPenalty = 0.10 × UnpaidPrincipalAtDueDate
    if payment default is established under sections 49 and 65
    otherwise 0

OutstandingPrincipal(asOfDate) =
    max(0, TaxPrincipalDue - PrincipalPaymentsAndApprovedOffsetsToDate)

```

Under s. 49(6), where a granted payment extension is missed, penalty and interest accrue from the original due date as if the extension were not granted.

#### 7.3 Interest for non-payment (NTAA s. 65)

```
ApplicableAnnualInterestRate(t) =
    EffectiveCBNMonetaryPolicyRate(t) + ApplicableMinisterialSpread(t)

AccruedInterest =
    approvedInterestCalculation(
        outstanding principal timeline,
        legally effective due date,
        payment dates,
        calculation as-of date,
        effective-dated interest rate schedule,
        prescribed day-count and compounding rules
    )

```

If required configuration is unavailable, return `INTEREST_POLICY_REQUIRED` and a pending amount; never fabricate zero or a final payable total.

#### 7.4 Total receivable and credit position

```
NetFilingPenalty = max(0, AssessedFilingPenalty - ApprovedFilingPenaltyWaiver)
NetPaymentPenalty = max(0, AssessedPaymentPenalty - ApprovedPaymentPenaltyWaiver)
NetInterest = max(0, AssessedInterest - ApprovedInterestWaiver)

OutstandingCharges = remaining unpaid net filing penalty
                   + remaining unpaid net payment penalty
                   + remaining unpaid net interest

CollectibleBalance = OutstandingPrincipal + OutstandingCharges

```

#### 7.5 Compliance decision matrix

| Filing | Payment | Late-filing penalty | Payment penalty/interest | 
| ----- | ----- | ----- | ----- | 
| On time | Fully paid by due date | No | No | 
| On time | Unpaid at due date | No | Yes, if applicable | 
| Late | Fully paid by due date | Yes, if applicable | No | 
| Late | Unpaid at due date | Yes, if applicable | Yes, if applicable | 
| Late | Nil liability or valid credit covers all principal by due date | Yes, if applicable | No | 

### Step 8 — False declaration and other compliance offences

The taxpayer must attest to the accuracy and completeness of the return. NTAA s. 124 prescribes a ₦1 million administrative penalty and statutory recovery as applicable for false declarations, or prosecution and conviction sanctions as prescribed. Do not automatically apply the penalty; create a compliance investigation case and require an authorized determination.

## 3. Corrected worked scenarios

All figures are in NGN. Each assumes the 2026 PIT regime applies, ordinary resident individual taxation, and **Employment Income excluded from the self-assessment taxable base** (with Employer Name and Payslip uploaded).

### Scenario A — Standard taxpayer with salary + foreign income (RET-2026-001, on-time)

* Employment income (disclosed & excluded): salary ₦5,000,000; Employer Name: `Acme Nigeria Ltd`; Payslip uploaded (`payslip_2026.pdf`). PAYE already deducted at source (not credited against non-employment tax).

* Assessable non-employment income: foreign income ₦12,000,000; ₦100,000 custom receipt labelled gift (assumed legally taxable for this fixture).

* Eligible reliefs: life assurance ₦1,000,000; NHIS ₦1,000,000; pension ₦400,000; NHF ₦116,250.

* Verified rent attributable to 2026: ₦1,000,000 (relief ₦200,000).

* Eligible non-final WHT: ₦350,000.

* Filing: 15 January 2027. Full net principal paid by 31 March 2027.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Employment income disclosed (excluded — taxed at source; payslip verified) | 5,000,000.00 *(excluded)* | 
| **Total assessable income (non-employment base)** | **12,100,000.00** | 
| Other eligible deductions | −2,516,250.00 | 
| Rent relief (20% × 1,000,000) | −200,000.00 | 
| **Chargeable income** | **9,383,750.00** | 
| Band 1: 800,000 × 0% | 0.00 | 
| Band 2: 2,200,000 × 15% | 330,000.00 | 
| Band 3: 6,383,750 × 18% | 1,149,075.00 | 
| **Computed PIT** | **1,479,075.00** | 
| WHT credit | −350,000.00 | 
| **Net assessment payable before post-assessment payments** | **1,129,075.00** | 
| Filing penalty, payment penalty, interest | 0.00 | 

If the ₦100,000 gift-labelled receipt is established as non-taxable, chargeable income is ₦9,283,750.00, computed PIT is ₦1,461,075.00, and net assessment payable is **₦1,111,075.00**.

### Scenario B — High earner with salary, CLO, final-tax investment income, gains and capped rent

* Employment income (disclosed & excluded): salary ₦15,000,000; Employer Name: `Zenith Holdings Plc`; Payslip uploaded. PAYE already deducted at source (not credited).

* Qualifying CLO ₦60,000,000: exempt ₦50,000,000; **chargeable gain ₦10,000,000**.

* Nigerian-company dividends ₦2,000,000 and short-term securities interest ₦1,500,000: final-tax (disclosed, excluded).

* Other long-term securities interest ₦1,200,000; rental income ₦800,000; taxable annuity ₦500,000.

* Other chargeable gains: ₦3,000,000.

* Deductions: pension ₦1,200,000; NHF ₦375,000; NHIS ₦225,000; life assurance ₦200,000 (total ₦2,000,000).

* Eligible annual rent ₦3,000,000: 20% = ₦600,000, capped at ₦500,000.

* Verified eligible non-final WHT: ₦900,000.

* Filing and payment obligations fulfilled on time.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Employment income disclosed (excluded — taxed at source; payslip verified) | 15,000,000.00 *(excluded)* | 
| Chargeable CLO gain | 10,000,000.00 | 
| Other chargeable gains | 3,000,000.00 | 
| Ordinary assessable investment and other income (1.2m + 0.8m + 0.5m) | 2,500,000.00 | 
| **Total assessable income** | **15,500,000.00** | 
| Other eligible personal deductions | −2,000,000.00 | 
| Capped rent relief | −500,000.00 | 
| **Chargeable income** | **13,000,000.00** | 
| Bands 1–3 (up to ₦12,000,000) | 1,950,000.00 | 
| Band 4: 1,000,000 × 21% | 210,000.00 | 
| **Computed PIT** | **2,160,000.00** | 
| WHT credit | −900,000.00 | 
| **Net assessment payable** | **1,260,000.00** | 

If the ₦500,000 annuity is independently established to be exempt, chargeable income is ₦12,500,000, computed PIT is ₦2,055,000, and net assessment payable is **₦1,155,000.00**.

### Scenario C — Negative assessment and three-month late filing (non-employment income)

* Filing date 15 June 2027; filing deadline 31 March 2027 (April, May, June = three months).

* Assessable consultancy/business profit ₦3,000,000; qualifying life assurance ₦250,000; no rent claim.

* Verified eligible non-final WHT credit: ₦1,500,000.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Total assessable income | 3,000,000.00 | 
| Life assurance deduction | −250,000.00 | 
| Chargeable income | 2,750,000.00 | 
| Computed PIT (1,950,000 × 15%) | 292,500.00 | 
| Eligible tax credits | −1,500,000.00 | 
| **Signed net assessment** | **−1,207,500.00** | 
| Potential credit subject to verification | 1,207,500.00 | 
| Principal due | 0.00 | 
| Filing penalty (100,000 + 2 × 50,000) | 200,000.00 | 
| Payment penalty/interest (no outstanding principal at due date) | 0.00 | 
| **Separate collectible charges, no authorized set-off** | **200,000.00** | 

### Scenario D — Positive assessment, three-month late filing, unpaid tax (non-employment income)

* Filing date and calculation as-of date: 15 June 2027. No extension or dispute.

* Assessable business/consultancy profit ₦12,000,000, no reliefs/credits. Nothing paid by 31 March 2027.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Chargeable income | 12,000,000.00 | 
| Computed PIT (330,000 + 1,620,000) | 1,950,000.00 | 
| **Net assessment and outstanding principal** | **1,950,000.00** | 
| Filing penalty | 200,000.00 | 
| Late payment penalty (1,950,000 × 10%) | 195,000.00 | 
| **Known collectible subtotal before interest** | **2,345,000.00** | 
| Late payment interest | Pending applicable rate, spread and approved calculation convention | 
| **Final collectible balance** | **2,345,000.00 + applicable interest** | 

### Scenario E — Pure employment earner (including minimum wage)

* Employment income disclosed: ₦840,000 (or any salary amount, e.g., ₦6,000,000); Employer Name provided; Payslip uploaded.

* No other income, credits or adjustments.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Employment income disclosed (Employer Name + Payslip uploaded) | 840,000.00 | 
| Excluded PAYE-taxed employment income | −840,000.00 | 
| Total and chargeable income | 0.00 | 
| Computed PIT | 0.00 | 
| **Net assessment (`NIL_BALANCE`)** | **0.00** | 

A required nil return must still be filed by the applicable date. If the same taxpayer independently earns ₦1,000,000 of ordinary taxable non-employment income and no other deductions apply, chargeable income is ₦1,000,000 and PIT is **₦30,000**.

## 4. Engineering implementation contract

### 4.1 Data model and output fields

| Area | Required fields/records | 
| ----- | ----- | 
| Identity | Tax ID, taxpayer/residence status, relevant tax authority, assessment ID, version, currency | 
| Dates | Income/basis period, return assessment year, payroll year, policy ID/effective date, filing due and actual dates, payment due dates, service/extension/objection dates, calculation as-of date | 
| Income | Original/source amounts; assessable, `TAXED_AT_SOURCE_EMPLOYMENT`, exempt, final-tax, out-of-scope and unresolved line items; linked evidence and legal rule IDs. **When `sourceType === 'EMPLOYMENT'`, require `employerName` (string, non-empty) and `payslipDocumentId` / `payslipUpload` (file metadata, MIME type, storage key, upload timestamp).** | 
| Gains | Asset/disposal records, basis/consideration, allowable cost, exemptions, CLO schedule, loss ledger and eligible capital allowances | 
| Deductions | Claimed, validated, rejected/pending amount and reason for every relief; rent allocation by year, share, evidence and cap | 
| Tax | Total assessable income, chargeable income, taxable amount/rate/tax per band, computed PIT, eligible non-PAYE credits, signed net assessment, status | 
| Payments | Credit IDs and payment/offset ledger, allocations, dates, refunds and set-off approvals; duplicate checks | 
| Compliance | Filing months in default, unpaid principal at due date, filing/payment penalties, interest and rate-table version, waivers, paid/outstanding charges | 
| Settlement | Potential credit, outstanding principal, known collectible subtotal, final collectible balance (nullable when pending), interest status and review status | 

### 4.2 Monetary arithmetic and determinism

* Preserve the existing integer-kobo interface (₦1 = 100 kobo). Use exact integers, BigInt or exact-decimal arithmetic; never IEEE floating-point for authoritative currency calculations.

* Represent rates as rational integers/basis points: 20% = 2000 bps; 15% = 1500 bps, etc.

* Accumulate exact rational tax across bands and round half-up to the nearest kobo at the computed annual PIT total.

* Use a consistent Africa/Lagos date convention for domestic statutory deadlines.

* Validate numeric ranges, dates and required evidence. Reject employment income entries missing `employerName` or `payslipDocumentId`, invalid negative rent, invalid credit signs, overlapping duplicate records and unknown regime IDs.

### 4.3 Reference pseudocode (not deployed code)

```
calculateIndividualPIT(returnInput, policy, asOfDate):
    resolve basis periods, applicable regime, jurisdiction
    for each incomeLine in returnInput.incomeLines:
        if incomeLine.sourceType == 'EMPLOYMENT':
            require non-empty incomeLine.employerName
            require valid incomeLine.payslipDocumentId
            tag incomeLine as TAXED_AT_SOURCE_EMPLOYMENT (disclosed only; assessable = 0)
        else:
            classify incomeLine, recording evidence and legal rule
    compute assessable source profits, gains, permitted losses and allowances
    totalIncome = ordinary assessable non-employment income less permitted losses/allowances
    rent = computeValidatedAttributableRent(returnInput, policy)
    rentRelief = min(roundMoney(rent * 20 / 100), 500_000 NGN)
    otherReliefs = computeValidatedSection30Deductions(returnInput, policy)
    chargeableIncome = max(0, totalIncome - otherReliefs - rentRelief)
    bandBreakdown = progressiveTax(chargeableIncome, policy.bandSchedule)
    computedPIT = roundMoney(sumExact(bandBreakdown.tax))
    credits = validateAndDeduplicateEligibleNonPAYECredits(returnInput, policy)
    signedNetAssessment = computedPIT - credits
    principalDue = max(0, signedNetAssessment)
    potentialCredit = max(0, -signedNetAssessment)
    determine filing penalties independently
    resolve payment obligations, paid amounts, due dates and defaults
    compute late payment penalty and applicable interest independently
    apply authorized waivers and reconcile paid charges
    derive outstanding principal and collectible balance
    flag material unresolved rules/evidence or interest as pending
    return traceable assessment breakdown with signed balance and ledger totals

```

### 4.4 UI/API acceptance requirements

1. Show both declared income (including disclosed Employment Income) and ordinary assessable income; clearly label Employment Income as **"Taxed at source (PAYE) — excluded from tax due"**.

2. **Employment Income Form Flow:** When the user selects **Employment Income**, dynamically render and enforce two required fields:

   * **Employer Name** (text input, required), and

   * **Payslip Upload** (file upload accepting PDF/JPG/PNG, required).
     Prevent saving or submitting the return if either field is missing.

3. Display rent relief alongside eligible deductions before the chargeable-income subtotal; remove rent from post-tax deduction screens and bill formulas.

4. Show tax band breakdown and net tax position, with non-PAYE credits separated from reliefs.

5. Show an explicit potential credit/refund review state for negative balances; disable a negative payment demand.

6. Display filing penalties and payment penalties separately, with distinct dates and outstanding principal.

7. Amounts displayed to the taxpayer, officer, exports and taxable-person ledger must reconcile to the same authoritative calculator response.

## 5. Minimum regression and acceptance cases

All inputs below are ordinary non-employment chargeable income, unless specifically stated. Units: NGN.

| ID | Input or condition | Expected result | 
| ----- | ----- | ----- | 
| PIT-001 | Chargeable income = 0 / 800,000 | PIT = 0 | 
| PIT-002 | Chargeable income = 800,001 | PIT = 0.15 | 
| PIT-003 | Chargeable income = 3,000,000 | PIT = 330,000 | 
| PIT-004 | Chargeable income = 3,000,001 | PIT = 330,000.18 | 
| PIT-005 | Chargeable income = 12,000,000 | PIT = 1,950,000 | 
| PIT-006 | Chargeable income = 12,000,001 | PIT = 1,950,000.21 | 
| PIT-007 | Chargeable income = 25,000,000 | PIT = 4,680,000 | 
| PIT-008 | Chargeable income = 25,000,001 | PIT = 4,680,000.23 | 
| PIT-009 | Chargeable income = 50,000,000 | PIT = 10,430,000 | 
| PIT-010 | Chargeable income = 50,000,001 | PIT = 10,430,000.25 | 
| PIT-011 | Chargeable income = 60,000,000 | PIT = 12,930,000 | 
| PIT-012 | Non-employment gross 5m, qualifying other deductions 400k, rent 1m, no credits | Rent relief 200k; chargeable income 4.4m; PIT = 582,000 | 
| PIT-013 | Rent = 2,500,000 / 2,500,001 / 3,000,000 | Relief capped at 500,000 | 
| PIT-014 | Rent 2m covering 24 months equally, 12 months in target year | Eligible rent 1m, relief 200k | 
| PIT-015 | Joint rent 2m, 40% taxpayer share | Relief 160k | 
| PIT-016 | Duplicate rent claims or unsupported rent changes | No duplicate relief; revalidate | 
| PIT-017 | Employment income 840,000 with Employer Name + Payslip uploaded; no other income | Disclosed 840k; excluded from base; nil tax (`NIL_BALANCE`) | 
| PIT-018 | Same employee has 1m ordinary non-employment income | PIT 30,000 absent other deductions | 
| PIT-019 | Non-employment chargeable income 840,000 | PIT 6,000 | 
| PIT-020 | Qualifying CLO = 50m / 60m | Chargeable CLO gain 0 / 10m | 
| PIT-021 | Nigerian dividend and corporate bond interest with confirmed final WHT | Fully disclosed, excluded from ordinary base; final WHT excluded from ordinary credits | 
| PIT-022 | Qualifying PRA pension/retirement benefit | Disclosed and exempt | 
| PIT-023 | Taxable annuity receipt 500k | Included in ordinary income, not excluded by default | 
| PIT-024 | Digital asset loss plus business income only | Loss not deducted against business income | 
| PIT-025 | Total assessable income 100k; eligible personal deductions 120k | Chargeable income and computed tax = 0; no credit created from excess relief | 
| PIT-026 | Scenario A (5m salary excluded; 12.1m non-employment) | Chargeable income 9,383,750; PIT 1,479,075.00; signed balance 1,129,075.00 | 
| PIT-027 | Scenario B (15m salary excluded; taxable annuity) | Chargeable income 13m; PIT 2,160,000; signed balance 1,260,000 | 
| PIT-028 | Scenario B (15m salary excluded; proven exempt annuity) | Signed balance 1,155,000 | 
| PIT-029 | Scenario C | Signed balance −1,207,500; separate late-filing charge 200,000; no default on principal | 
| PIT-030 | Scenario D | Filing 200k; payment penalty 195k; known subtotal 2,345,000; interest additional | 
| PIT-031 | Valid return filed March 31 / April 1 / May 1 / June 15, 2027 | Filing penalty 0 / 100k / 150k / 200k, respectively, absent extension | 
| PIT-032 | Timely filing; principal 1m wholly unpaid at lawful due date | Filing penalty 0; payment penalty 100k; applicable interest | 
| PIT-033 | Late filing; 1m principal fully paid by lawful due date | Filing penalty only; no payment penalty or interest | 
| PIT-034 | 1m principal, 400k post-assessment payment by due date, no others | Unpaid principal 600k; payment penalty 60k; interest calculated on applicable unpaid timeline | 
| PIT-035 | Approved payment extension missed | Default calculation refers to original payment due date under s. 49(6) | 
| PIT-036 | Interest configuration not approved | Interest pending; known subtotal only; final total unavailable | 
| PIT-037 | Duplicate WHT/payment credit ID | Credit not applied twice; review required for conflicting data | 
| PIT-038 | Authorized partial penalty waiver | Only approved amount remitted, with audit evidence; underlying signed tax unchanged | 
| PIT-039 | Same snapshot recalculated multiple times | Identical output, no duplicate charge or waiver | 
| PIT-040 | Historical/pre-2026 or transitional source periods | Select approved applicable regime; no forced use of new rates solely by filing date | 
| PIT-041 | Chargeable income 800,000.10 | Exact PIT 0.015 rounded half-up to ₦0.02 under proposed convention | 
| PIT-042 | Principal already covered by verified credits and/or payments by due date | No late-payment penalty or interest; filing compliance assessed independently | 
| PIT-043 | Employment income selected with missing `employerName` or missing `payslipDocument` | Validation error (`EVIDENCE_REQUIRED`); submission blocked | 
| PIT-044 | Employment income 10m with valid `employerName` + `payslipDocument` and no other income | Disclosed 10m; excluded from PIT base; Computed PIT = 0; PAYE not credited | 

## 6. Change log and release gates

| Correction | Engineering acceptance requirement | 
| ----- | ----- | 
| Employment income excluded from PIT base | Disclose employment income with mandatory `employerName` + `payslipDocument`; exclude from `OrdinaryAssessableIncome` and do not apply PAYE credits against non-employment tax. | 
| Rent relief moved before bands | Remove all post-tax rent subtraction; reproduce A/B and rent boundary tests. | 
| Income/exemption treatment corrected | Classify exempt retirement benefits, final-tax instruments, taxable annuity and CLO correctly; maintain full disclosure. | 
| Period terminology | Separate basis/income year, return assessment year, payroll year, effective regime and dates. | 
| Independent compliance | Implement distinct filing and payment rules, effective dates, defaults, partial payments, interest and waivers. | 
| Signed balances | Preserve credit position while calculating collectible principal and charges separately. | 
| Gold fixtures | Update automated test suite to match Revision 2.1 fixtures (`PIT-001` through `PIT-044`). | 

**Before production sign-off**

* \[ \] Tax-policy/legal SME signs off on the product workflow rule excluding PAYE-taxed employment income from individual self-assessment aggregation (and confirms no conflict with relevant SIRS/NRS rules).

* \[ \] Confirm file-upload limits, allowed MIME types (PDF/JPG/PNG), and storage/retention policy for uploaded payslips.

* \[ \] Approve edge rules for share-disposal threshold equality, eligibility of foreign income/credits, gifts, annuities, and capital allowance/loss schedules.

* \[ \] Obtain applicable interest rate/spread, day-count/compounding methodology, payment-default handling and extension rules; make configuration effective-dated.

* \[ \] Engineering maps this document to actual engine/storage/API/UI and completes unit, integration and end-to-end regression tests.

## 7. Statutory sources

1. **Nigeria Tax Act, 2025**, particularly ss. 22–32, Part VIII (ss. 34, 50–51), s. 58 and Fourth Schedule, and s. 163. [National Assembly — Act](https://www.nass.gov.ng/documents/download/11249) · [LIRS — Gazette](https://www.lirs.gov.ng/assets/docs/Gazette%20-%20NIGERIA%20TAX%20ACT%2C%202025.pdf)

2. **Nigeria Tax Administration Act, 2025**, particularly ss. 13, 34, 49, 51, 55, 65–67, 101, and 124. [National Assembly — Act](https://nass.gov.ng/documents/download/11250-1)

3. **Joint Revenue Board, Personal Income Tax Guidelines, 2026**, §§8–15 and Appendices 1–2. [JRB release](https://www.jrb.gov.ng/media-centre/jrb-releases-personal-income-tax-guidelines-2026) · [Full guidelines PDF](https://cms-api.jrb.gov.ng/api/news-document-assets/file/2026-pit-guidelines-TJG3n9-T%20%281%29.pdf)

4. **Lagos State Internal Revenue Service**, [2026 individual annual returns filing notice](https://www.lirs.gov.ng/assets/docs/Ind_tax_returns_2026.pdf) and [Tax FAQs](https://lirs.gov.ng/faq).