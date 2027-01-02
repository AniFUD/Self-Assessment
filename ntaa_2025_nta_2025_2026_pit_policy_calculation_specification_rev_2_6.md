# NTAA 2025 / NTA 2025 — 2026 Personal Income Tax Policy & Calculation Specification

**Revision:** 2.6 — remaining-balance waterfall progressive tax band formula (`First ₦800k`, `Next ₦2.2m`, `Next ₦9m`, `Next ₦13m`, `Next ₦25m`, `Remaining balance`) with recalculated scenarios and regression fixtures

**Prepared:** 1 January 2027

**Effective tax regime:** 1 January 2026 (`NTAA_2025_2026`; preserve the existing identifier for compatibility)

**Example income reporting period:** 1 January–31 December 2026

**Example annual return year of assessment:** 2027 (statutory filing deadline: 31 March 2027, subject to a valid extension)

**Target implementation references:** `server/taxEngine.ts` and `shared/money.ts` (implementation not inspected)

**Currency:** Nigerian Naira (NGN, ₦)

**Status:** Revised engineering specification for tax-policy review and implementation; not evidence of production engine verification.

> This document supersedes Revision 2.5. Under this specification:
>
> 1. **Tax Charge** is computed using a **remaining-balance waterfall** across the six progressive PIT bands: the first `₦800,000` is taxed at `0%`, then the remaining balance is applied directly to the next band (`Next ₦2.2m` at `15%`), then any remaining balance to the next (`Next ₦9m` at `18%`), then `Next ₦13m` at `21%`, then `Next ₦25m` at `23%`, and any remaining balance above `₦50m` at `25%`.
>
> 2. **Tax Due** replaces **Net Assessment Balance** as the final assessment output (`TaxDue = TaxCharge − DeemedEmploymentTax − OtherEligibleCredits`).
>
> 3. Taxpayers may add **multiple Employment Income entries**. For **each** employment entry, **Employer Name** and a **Payslip document upload** are mandatory, and the aggregate `DeemedEmploymentTax` is automatically deducted from `Tax Charge` to arrive at `Tax Due` irrespective of other income types selected.
>
> 4. **Annuities** follow the same unearned-income rule as Nigerian-company dividends and short-term securities interest: disclosed for completeness, excluded from the ordinary PIT base, and any final tax deducted is not reused as an ordinary credit.

## 1. Statutory & product policy overview

| Policy element | Corrected rule | Legal/policy basis | 
| ----- | ----- | ----- | 
| Individual annual returns | Taxable persons file prescribed returns, even where tax due is nil; applicable non-residents also file as required. Disclose all income sources, including employment income, exempt income and final-tax income. | NTAA ss. 13, 34; JRB §11 | 
| Employment income (multiple entries; PAYE-taxed at source) | Taxpayers may add **one or more Employment Income entries**. Each entry requires **Employer Name** and **Payslip document upload**. Non-exempt employment income enters total income, and its aggregate standalone `DeemedEmploymentTax = calculateTaxCharge(NonExemptEmploymentIncome)` is **automatically deducted from `Tax Charge` to arrive at `Tax Due`** irrespective of other income types selected. | Product workflow policy; PAYE deduction-at-source framework | 
| Taxpayer identification and jurisdiction | Use the validated Tax ID and determine the competent authority under statutory jurisdiction/residency rules. Do not assume every taxpayer belongs to a SIRS. | NTAA registration and jurisdiction provisions; First Schedule | 
| Income period vs return year | Store the income/basis period separately from the annual return year, payroll tax year and policy effective date. | NTAA s. 13; NTA ss. 22–26; JRB §§9, 11; LIRS 2026 filing notice | 
| Consolidated Relief Allowance (CRA) | Not available under the 2026 NTA PIT regime. CRA = ₦0, not a tax credit. Older regimes must retain their own policies. | NTA s. 30 | 
| National minimum wage | Qualifying aggregate employment income at or below the applicable national minimum wage (₦70,000/month or ₦840,000/year in 2026) is exempt (₦0 tax). Assess other non-employment income independently. | NTA s. 163(1)(t); applicable minimum wage legislation | 
| Rent relief | Deduct 20% of eligible annual rent paid, capped at ₦500,000, from total income **before** calculating Tax Charge. Never deduct it from Tax Due. | NTA ss. 30–32; JRB §9 and Appendix 1 | 
| Compensation for loss of office (CLO) | Qualifying compensation up to ₦50 million is not a chargeable gain; the excess is a chargeable gain, not salary. Apply statutory deduction-at-source requirements to the excess. | NTA ss. 50, 163(1)(l); JRB §15 | 
| Exempt pension and gratuity | Pension, gratuity and retirement benefits granted in accordance with the Pension Reform Act are exempt. Other receipts require classification. | NTA s. 163(1)(i) | 
| Final-tax unearned / investment income (dividends, short-term securities interest, annuities) | Include in disclosure but exclude from the ordinary PIT base when final-tax conditions are satisfied. Final tax is not an ordinary PIT credit. | NTA s. 28(2)(b)(iv); NTAA s. 51; product unearned-income policy | 
| Tax Charge (remaining-balance progressive PIT bands) | Six progressive bands from 0% to 25% (`First ₦800k`, `Next ₦2.2m`, `Next ₦9m`, `Next ₦13m`, `Next ₦25m`, `Remaining balance`). Each band taxes up to its maximum slice from the remaining chargeable income balance. | NTA s. 58 and Fourth Schedule | 
| Signed Tax Due | Preserve negative, zero and positive `TaxDue` balances. Refunds or set-offs require authority approval under the applicable process. | NTAA ss. 34(2), 55 | 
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

For an ordinary annual individual return, 2025 income is reported in the 2026 return (due 31 March 2026), and 2026 income in the 2027 return (due 31 March 2027). The annual return year alone must **not** determine the substantive rates or eligibility of deductions. Never automatically recalculate historical assessments at new rates. Scenarios below assume a 2026 income period to which the new rates apply.

### 1.2 Calculation flow

```mermaid
flowchart TD
    A[Capture all declared income and source evidence] --> B[Resolve regime, basis period, residency and jurisdiction]
    B --> C[Classify assessable, employment, exempt, final-tax and unresolved income]
    C --> C1[For EACH Employment entry: require Employer Name & Payslip upload]
    C1 --> C2[Sum non-exempt Employment entries & compute DeemedEmploymentTax]
    C --> D[Compute assessable business profits and chargeable gains]
    D --> E[Apply eligible losses and capital allowances]
    E --> F[Determine total income including non-exempt Employment Income]
    F --> G[Deduct section 30 reliefs including verified rent relief]
    G --> H[Determine non-negative chargeable income]
    H --> I[Compute Tax Charge via remaining-balance progressive PIT bands]
    I --> J[Compute Tax Due: Tax Charge - DeemedEmploymentTax - Eligible WHT/other credits]
    C2 --> J
    J --> K[Preserve signed Tax Due]
    K --> L[Resolve filing compliance independently]
    K --> M[Resolve outstanding payment obligations independently]
    L --> N[Separate penalties, interest and approved waivers]
    M --> N
    N --> O[Publish Tax Due, collectible balance and credit position]
```

## 2. Step-by-step computation policy and formulas

### Step 1 — Income capture, employment (multiple entries), business and CLO

Record every declared source including amount, source type, period, currency, payer/employer, jurisdiction, associated withholding and supporting evidence. Classify each line once. Preserve original declared amounts even if a line is excluded from ordinary tax.

| Source | Treatment | 
| ----- | ----- | 
| **Employment (multiple entries allowed):** salary, allowances, bonus, commission, directors' emoluments, benefits-in-kind, terminal bonus | Taxpayers may add **multiple Employment Income entries** (e.g., concurrent jobs or job changes within the year). **Mandatory inputs for each entry:** (1) `employerName` (legal name of employer) and (2) `payslipDocument` (uploaded payslip file). Aggregate non-exempt employment income enters `OrdinaryAssessableIncome`, and its standalone Tax Charge (`DeemedEmploymentTax`) is **automatically deducted from `Tax Charge` to compute `Tax Due` in Step 6** irrespective of any other income types selected. | 
| Trade, business, profession, consultancy, contracts, honoraria and profit share | Determine assessable profits, not automatically gross receipts. Apply allowable expenses, adjustments and partnership attribution as appropriate. | 
| Pensions, gratuities and retirement benefits | Exempt when qualifying under the Pension Reform Act; classify non-qualifying amounts under applicable rules. | 
| Foreign income | Determine residency, source, nature, treaty relief, eligible exemptions and foreign-tax credit rules. NTA s. 163(1)(s) provides an exemption for certain foreign-source dividend, interest, rent and royalty remitted through approved channels. | 
| Grants, prizes, awards, winnings, estate/trust receipts, gifts, custom earned income | Establish the legal nature and assessability; route unresolved items for review. | 

**Employment income validation & deemed tax deduction rules:**

1. Taxpayers can add **one or more Employment Income entries** (`employmentEntries[]` / multiple `sourceType === 'EMPLOYMENT'` line items).

2. For **every** Employment Income entry added, the UI and API **must** require:

   * **Employer Name** (`employerName`: non-empty string), and

   * **Payslip Upload** (`payslipDocument`: valid uploaded document, e.g., PDF/JPEG/PNG, linked to that specific employment entry).

3. If **any** employment entry is missing `employerName` or `payslipDocument`, block submission and flag `EVIDENCE_REQUIRED`.

4. **Deemed Employment Tax Deduction formula:** Sum all non-exempt employment entries (`NonExemptEmploymentIncome = sum(employmentEntry.amount)`) and run the remaining-balance progressive Tax Charge calculation on that aggregate employment sum:

```text
DeemedEmploymentTax = calculateTaxCharge(NonExemptEmploymentIncome, policy.bandSchedule)
```

* **Single or Multiple Employment Example:** Whether a taxpayer enters a single Employment Income of `₦1,000,000` (Employer A) or two entries of `₦600,000` (Employer A) + `₦400,000` (Employer B), the aggregate `NonExemptEmploymentIncome` is `₦1,000,000`. Band 1 takes `₦800,000` at `0%` (`₦0`), leaving `₦200,000` which falls into Band 2 at `15%` (`₦30,000`), so `DeemedEmploymentTax = ₦30,000`. This `₦30,000` is automatically deducted from `Tax Charge` to determine `Tax Due` in Step 6, irrespective of what other income types are selected.

* Because `DeemedEmploymentTax` automatically accounts for employer PAYE deducted at source, do **not** also add a separate manual PAYE credit for the same employment income in Step 6 (no double counting).

**Minimum-wage employment:** Qualifying aggregate full-year employment income at or below the national minimum wage (₦70,000/month or ₦840,000/year in 2026) is exempt (`NonExemptEmploymentIncome = 0`, `DeemedEmploymentTax = 0`). Any separate non-employment income is assessed independently.

**Compensation for loss of office:**

```text
ExemptCLO = min(QualifyingCLO, 50_000_000)
ChargeableCLOGain = max(0, QualifyingCLO - 50_000_000)
```

Only qualifying compensation is eligible. The excess feeds the chargeable-gains schedule in Step 3 exactly once.

### Step 2 — Investment, unearned income and final-tax exclusions

| Category | Ordinary PIT treatment | 
| ----- | ----- | 
| Nigerian-company dividend on which prescribed tax has been deducted | Franked/final-tax income under NTAA s. 51(3); disclose, exclude from ordinary base and do not reuse final WHT as a credit. | 
| Short-term securities interest subject to deduction at source | Final-tax treatment for individuals under NTAA s. 51(5); disclose and exclude from ordinary base when conditions are met. | 
| **Annuity receipts (unearned income)** | **Same treatment as dividends and short-term securities interest:** disclose for completeness, **exclude from the ordinary PIT base** (`FINAL_TAX`), and do not reuse any final tax deducted at source as an ordinary PIT credit. | 
| Corporate bond interest subject to deduction at source | Final-tax treatment under NTAA s. 51(5), even if instrument is long-term. | 
| Interest income from bonds issued by Nigerian federal or state government | Exempt under NTA s. 163(1)(n); distinguish from corporate bonds. | 
| Foreign dividend, interest, rent or royalty | Apply residency, specific exemptions including s. 163(1)(s), treaty and final-tax rules as applicable. | 
| Other interest, royalties, rent received, securities income, discounts, family/estate income, other investment receipts | Include only the assessable amount after source-specific rules and exemptions; eligible non-final WHT may be credited if validated. | 
| Non-resident receipts | Route through applicable non-resident scope and final deduction rules, including NTAA s. 51(2). | 

Use mutually exclusive treatment tags such as `ORDINARY_ASSESSABLE`, `EMPLOYMENT_WITH_DEEMED_PAYE`, `EXEMPT`, `FINAL_TAX`, `OUT_OF_SCOPE` and `REVIEW_REQUIRED`.

### Step 3 — Chargeable gains and disposal losses

Apply NTA Chapter Two Part VIII to each disposal of property, shares, money instruments, digital/virtual assets and other chargeable assets.

```text
RawGainOrLoss = StatutoryDisposalConsideration - LegallyAllowableDisposalCosts
ChargeableGain = positive gain remaining after applicable exemption/reinvestment relief
CapitalGainsIncluded = sum(ChargeableGain for each disposal) + ChargeableCLOGain
EligibleDisposalLoss = separately tracked and applied only under lawful loss-offset rules
```

Track disallowed and unused losses separately. Digital/virtual-asset losses may only offset profit or gains from digital/virtual assets (NTA s. 28(3)).

### Step 4 — Total income, adjustments and eligible deductions

```text
AssessableBusinessProfit =
    AccountingProfit + StatutoryAddBacks + ApplicableBalancingCharges
    - AllowableSourceDeductions - ApplicableBalancingAllowances

OrdinaryAssessableIncome =
    NonExemptEmploymentIncome
    + AssessableBusinessProfit
    + OrdinaryInvestmentIncome
    + OtherOrdinaryAssessableIncome
    + CapitalGainsIncluded

TotalIncome =
    OrdinaryAssessableIncome
    - EligibleLossDeduction
    - EligibleCapitalAllowance
```

**Section 30 eligible personal deductions (subject to prescribed claims/evidence):**

| Deduction | Eligible basis | 
| ----- | ----- | 
| National Housing Fund (NHF) | Actual qualifying contribution by the individual. | 
| National Health Insurance Scheme (NHIS) | Actual qualifying amount deducted/remitted. | 
| Pension (PRA / existing NPS field) | Actual qualifying statutory and eligible voluntary contributions paid/remitted under the Pension Reform Act. | 
| Owner-occupied residential housing loan interest | Legally qualifying interest component, not loan principal. | 
| Life assurance / deferred annuity | Qualifying premium or annuity amount actually paid in the preceding year of assessment (NTA s. 30(2)(a)(v)). | 
| Rent relief | Step 4.1 below (20% of verified annual rent, capped at ₦500,000). | 
| Other reliefs | Only a specific effective statutory entitlement approved by the authority. CRA is zero under this regime. | 

```text
OtherEligiblePersonalDeductions =
    EligibleNHF + EligibleNHIS + EligiblePension
    + EligibleHousingLoanInterest + EligibleLifeAssuranceOrDeferredAnnuity
    + OtherExplicitlyAuthorizedPersonalDeductions

TotalEligiblePersonalDeductions =
    OtherEligiblePersonalDeductions + EligibleRentRelief

ChargeableIncome =
    max(0, TotalIncome - TotalEligiblePersonalDeductions)
```

#### Step 4.1 — Rent relief validation and calculation

Rent relief is a **pre-tax income deduction** (NTA s. 30(2)(a)(vi)). It is not a post-tax credit.

```text
EligibleAnnualRent = sum(verified rent attributable to the relevant year
                         and actually borne by this taxpayer)

EligibleRentRelief = min(0.20 × EligibleAnnualRent, 500_000)
```

### Step 5 — Tax Charge calculation (remaining-balance waterfall PIT bands)

Apply the six progressive bands sequentially to **Chargeable Income ($C$)**. Start with `Remaining = ChargeableIncome`. Each band takes up to its maximum slice directly from `Remaining`, multiplies that slice by the band rate, and passes any remaining balance to the next band:

| Band | Max Slice Taken from Remaining Balance | Rate | Max Tax in Band | Cumulative Income Covered | Cumulative Tax at Upper Limit |
|---|---:|---:|---:|---:|---:|
| **1** | First ₦800,000 | 0% | ₦0 | ₦800,000 | ₦0 |
| **2** | Next ₦2,200,000 | 15% | ₦330,000 | ₦3,000,000 | ₦330,000 |
| **3** | Next ₦9,000,000 | 18% | ₦1,620,000 | ₦12,000,000 | ₦1,950,000 |
| **4** | Next ₦13,000,000 | 21% | ₦2,730,000 | ₦25,000,000 | ₦4,680,000 |
| **5** | Next ₦25,000,000 | 23% | ₦5,750,000 | ₦50,000,000 | ₦10,430,000 |
| **6** | Any remaining balance | 25% | Unbounded | Above ₦50,000,000 | ₦10,430,000 + 25% × excess |

```text
remaining = ChargeableIncome
taxCharge = 0

for each band in [
    { maxSlice:  800_000, rate: 0.00 },
    { maxSlice:  2_200_000, rate: 0.15 },
    { maxSlice:  9_000_000, rate: 0.18 },
    { maxSlice: 13_000_000, rate: 0.21 },
    { maxSlice: 25_000_000, rate: 0.23 },
    { maxSlice: INFINITY,   rate: 0.25 }
]:
    if remaining <= 0:
        break
    taxableInBand = min(remaining, band.maxSlice)
    bandTax = taxableInBand × band.rate
    taxCharge = taxCharge + bandTax
    remaining = remaining - taxableInBand
```

### Step 6 — Tax credits, Deemed Employment Tax Deduction, and final Tax Due

Credits and `DeemedEmploymentTax` reduce `TaxCharge` to arrive at `TaxDue`.

```text
DeemedEmploymentTax = calculateTaxCharge(NonExemptEmploymentIncome, policy.bandSchedule)

EligibleCredits =
    DeemedEmploymentTax
    + VerifiedNonFinalWHT
    + OtherVerifiedNonPAYETaxRemittancesOrStatutoryCredits

TaxDue = TaxCharge - EligibleCredits
TaxPrincipalDue = max(0, TaxDue)
PotentialCredit = max(0, -TaxDue)
```

**Key rule:** `DeemedEmploymentTax` is always deducted from `TaxCharge` irrespective of whether the taxpayer has only Employment Income (single or multiple employers) or also has Business, Investment, Foreign, or Capital Gains income. Do not also add a duplicate manual PAYE credit for the same employment income.

| Condition | Assessment status | Display | 
| ----- | ----- | ----- | 
| `TaxDue > 0` | `POSITIVE_LIABILITY` | Tax Due (payable) | 
| `TaxDue = 0` | `NIL_BALANCE` | Nil Tax Due | 
| `TaxDue < 0` | `NEGATIVE_CREDIT` | Potential refundable/set-off credit, subject to section 55 verification | 

Preserve the signed `TaxDue` without flooring it when storing, previewing or presenting the assessment. Do not issue a negative payment demand.

### Step 7 — Filing penalties, payment penalties and interest

Filing compliance and payment compliance are separate. A nil/credit assessment may still attract filing penalties if the person was obliged to file.

#### 7.1 Filing compliance (NTAA s. 101)

```text
m = number of months in which filing failure continues,
    measured from the day after the effective filing due date
    through the valid filing date (or asOfDate if unfiled)

LateFilingPenalty =
    0                               if m = 0
    100_000 + 50_000 × (m - 1)       if m >= 1 and s.101 applies
```

#### 7.2 Payment compliance (NTAA ss. 49, 65)

```text
UnpaidPrincipalAtDueDate =
    max(0, TaxPrincipalDue - PrincipalPaymentsAndApprovedOffsetsByDueDate)

LatePaymentPenalty = 0.10 × UnpaidPrincipalAtDueDate
    if payment default is established under sections 49 and 65
    otherwise 0

OutstandingPrincipal(asOfDate) =
    max(0, TaxPrincipalDue - PrincipalPaymentsAndApprovedOffsetsToDate)
```

#### 7.3 Interest for non-payment (NTAA s. 65)

```text
ApplicableAnnualInterestRate(t) =
    EffectiveCBNMonetaryPolicyRate(t) + ApplicableMinisterialSpread(t)
```

If required configuration is unavailable, return `INTEREST_POLICY_REQUIRED` and a pending amount; never fabricate zero or a final payable total.

#### 7.4 Total receivable and credit position

```text
NetFilingPenalty = max(0, AssessedFilingPenalty - ApprovedFilingPenaltyWaiver)
NetPaymentPenalty = max(0, AssessedPaymentPenalty - ApprovedPaymentPenaltyWaiver)
NetInterest = max(0, AssessedInterest - ApprovedInterestWaiver)

OutstandingCharges = remaining unpaid net filing penalty
                   + remaining unpaid net payment penalty
                   + remaining unpaid net interest

CollectibleBalance = OutstandingPrincipal + OutstandingCharges
```

### Step 8 — False declaration and other compliance offences

NTAA s. 124 prescribes a ₦1 million administrative penalty and statutory recovery as applicable for false declarations. Create a compliance investigation case and require an authorized determination; never apply automatically.

## 3. Corrected worked scenarios

All figures are in NGN. Each assumes the 2026 PIT regime applies, ordinary resident individual taxation, the remaining-balance waterfall **Tax Charge** schedule, **annuities** excluded under the final-tax unearned-income rule, and **Deemed Employment Tax** deducted from `Tax Charge` to produce **Tax Due**.

### Scenario 0 (Core Employment Use Case) — ₦1,000,000 Employment Income (Single, Multiple & Combined)

#### Part 1: Single or Multiple Employment Income Only

* **Single:** `₦1,000,000` (Employer: `Acme Nigeria Ltd`, Payslip: `payslip_acme.pdf`), OR

* **Multiple:** `₦600,000` (Employer 1: `Acme Nigeria Ltd`, Payslip: `payslip_acme.pdf`) + `₦400,000` (Employer 2: `Beta Logistics Ltd`, Payslip: `payslip_beta.pdf`).

* No other income, reliefs, or credits.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Total & chargeable income | 1,000,000.00 | 
| Band 1: First `800,000 × 0%` *(remaining: 200,000)* | 0.00 | 
| Band 2: Remaining `200,000 × 15%` *(remaining: 0)* | 30,000.00 | 
| **Tax Charge** | **30,000.00** | 
| Less: Deemed Employment Tax Deduction | −30,000.00 | 
| **Tax Due (`NIL_BALANCE`)** | **0.00** | 

#### Part 2: Employment Income (`₦1,000,000`) + Other Income (`₦2,000,000` Business Profit)

* Employment income: `₦1,000,000` (Deemed Employment Tax = `₦30,000`); Employer Name(s) + Payslip(s) uploaded.

* Assessable business profit: `₦2,000,000`.

* No reliefs or other credits.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Total & chargeable income (`1,000,000 + 2,000,000`) | 3,000,000.00 | 
| Band 1: First `800,000 × 0%` *(remaining: 2,200,000)* | 0.00 | 
| Band 2: Next `2,200,000 × 15%` *(remaining: 0)* | 330,000.00 | 
| **Tax Charge** | **330,000.00** | 
| Less: Deemed Employment Tax Deduction | −30,000.00 | 
| **Tax Due** | **300,000.00** | 

### Scenario A — Standard taxpayer with salary + foreign income (RET-2026-001, on-time)

* Employment income: salary `₦5,000,000`; Employer Name: `Acme Nigeria Ltd`; Payslip uploaded.

  * `DeemedEmploymentTax` on `₦5,000,000`: Band 1 (`800k × 0%` = `₦0`) + Band 2 (`2.2m × 15%` = `₦330,000`) + Band 3 (`2m × 18%` = `₦360,000`) = **`₦690,000.00`**.

* Assessable foreign income: `₦12,000,000`; `₦100,000` custom receipt labelled gift (assumed legally taxable for this fixture).

* Eligible reliefs: life assurance `₦1,000,000`; NHIS `₦1,000,000`; pension `₦400,000`; NHF `₦116,250` (total `₦2,516,250`).

* Verified rent attributable to 2026: `₦1,000,000` (relief `₦200,000`).

* Eligible non-final WHT: `₦350,000`.

* Filing: 15 January 2027. Full net principal paid by 31 March 2027.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Total income (`5,000,000 + 12,000,000 + 100,000`) | 17,100,000.00 | 
| Other eligible deductions | −2,516,250.00 | 
| Rent relief (`20% × 1,000,000`) | −200,000.00 | 
| **Chargeable income** | **14,383,750.00** | 
| Band 1: First `800,000 × 0%` *(remaining: 13,583,750)* | 0.00 | 
| Band 2: Next `2,200,000 × 15%` *(remaining: 11,383,750)* | 330,000.00 | 
| Band 3: Next `9,000,000 × 18%` *(remaining: 2,383,750)* | 1,620,000.00 | 
| Band 4: Remaining `2,383,750 × 21%` *(remaining: 0)* | 500,587.50 | 
| **Tax Charge** | **2,450,587.50** | 
| Less: Deemed Employment Tax Deduction | −690,000.00 | 
| Less: WHT credit | −350,000.00 | 
| **Tax Due** | **1,410,587.50** | 
| Filing penalty, payment penalty, interest | 0.00 | 

If the `₦100,000` gift-labelled receipt is established as non-taxable, chargeable income is `₦14,283,750.00`, Tax Charge is `₦2,429,587.50`, and **Tax Due** is **`₦1,389,587.50`**.

### Scenario B — High earner with salary, CLO, final-tax unearned income (dividends, short-term interest, annuity), gains and capped rent

* Employment income: salary `₦15,000,000`; Employer Name: `Zenith Holdings Plc`; Payslip uploaded.

  * `DeemedEmploymentTax` on `₦15,000,000`: Band 1 (`800k × 0%`) + Band 2 (`2.2m × 15%` = `₦330,000`) + Band 3 (`9m × 18%` = `₦1,620,000`) + Band 4 (`3m × 21%` = `₦630,000`) = **`₦2,580,000.00`**.

* Qualifying CLO `₦60,000,000`: exempt `₦50,000,000`; **chargeable gain `₦10,000,000`**.

* Final-tax unearned income (disclosed, excluded from ordinary PIT base): Nigerian-company dividends `₦2,000,000`, short-term securities interest `₦1,500,000`, and **annuity receipt `₦500,000`** (total `₦4,000,000` excluded).

* Other long-term securities interest `₦1,200,000`; rental income `₦800,000`.

* Other chargeable gains: `₦3,000,000`.

* Deductions: pension `₦1,200,000`; NHF `₦375,000`; NHIS `₦225,000`; life assurance `₦200,000` (total `₦2,000,000`).

* Eligible annual rent `₦3,000,000`: 20% = `₦600,000`, capped at `₦500,000`.

* Verified eligible non-final WHT: `₦900,000`.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Ordinary assessable salary | 15,000,000.00 | 
| Chargeable CLO gain | 10,000,000.00 | 
| Other chargeable gains | 3,000,000.00 | 
| Ordinary assessable investment and other income (`1.2m + 0.8m`; annuity excluded) | 2,000,000.00 | 
| **Total income** | **30,000,000.00** | 
| Other eligible personal deductions | −2,000,000.00 | 
| Capped rent relief | −500,000.00 | 
| **Chargeable income** | **27,500,000.00** | 
| Bands 1–4 (`25,000,000` covered; *remaining: 2,500,000*) | 4,680,000.00 | 
| Band 5: Remaining `2,500,000 × 23%` *(remaining: 0)* | 575,000.00 | 
| **Tax Charge** | **5,255,000.00** | 
| Less: Deemed Employment Tax Deduction | −2,580,000.00 | 
| Less: WHT credit | −900,000.00 | 
| **Tax Due** | **1,775,000.00** | 

### Scenario C — Negative Tax Due and three-month late filing (non-employment income)

* Filing date 15 June 2027; filing deadline 31 March 2027 (April, May, June = three months).

* Assessable consultancy/business profit `₦3,000,000`; qualifying life assurance `₦250,000`; no rent claim.

* Verified eligible non-final WHT credit: `₦1,500,000`.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Total assessable income | 3,000,000.00 | 
| Life assurance deduction | −250,000.00 | 
| Chargeable income | 2,750,000.00 | 
| Band 1: First `800,000 × 0%` *(remaining: 1,950,000)* | 0.00 | 
| Band 2: Remaining `1,950,000 × 15%` *(remaining: 0)* | 292,500.00 | 
| **Tax Charge** | **292,500.00** | 
| Eligible tax credits | −1,500,000.00 | 
| **Signed Tax Due (`NEGATIVE_CREDIT`)** | **−1,207,500.00** | 
| Potential credit subject to verification | 1,207,500.00 | 
| Principal due | 0.00 | 
| Filing penalty (`100,000 + 2 × 50,000`) | 200,000.00 | 
| Payment penalty/interest (no outstanding principal at due date) | 0.00 | 
| **Separate collectible charges, no authorized set-off** | **200,000.00** | 

### Scenario D — Positive Tax Due, three-month late filing, unpaid tax (non-employment income)

* Filing date and calculation as-of date: 15 June 2027. No extension or dispute.

* Assessable business/consultancy profit `₦12,000,000`, no reliefs/credits. Nothing paid by 31 March 2027.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Chargeable income | 12,000,000.00 | 
| Band 1 (`800k × 0%`) + Band 2 (`2.2m × 15%` = `330k`) + Band 3 (`9m × 18%` = `1.62m`) | 1,950,000.00 | 
| **Tax Charge / Tax Due and outstanding principal** | **1,950,000.00** | 
| Filing penalty | 200,000.00 | 
| Late payment penalty (`1,950,000 × 10%`) | 195,000.00 | 
| **Known collectible subtotal before interest** | **2,345,000.00** | 
| Late payment interest | Pending applicable rate, spread and approved calculation convention | 
| **Final collectible balance** | **2,345,000.00 + applicable interest** | 

### Scenario E — National minimum wage exemption

* Full-year qualifying employment gross salary: `₦70,000` per month × 12 = `₦840,000`; Employer Name + Payslip uploaded.

* No other income, credits or adjustments.

| Computation | Amount (₦) | 
| ----- | ----- | 
| Employment income disclosed | 840,000.00 | 
| Exempt qualifying employment income | −840,000.00 | 
| Total and chargeable income | 0.00 | 
| Tax Charge / Deemed Employment Tax | 0.00 | 
| **Tax Due (`NIL_BALANCE`)** | **0.00** | 

## 4. Engineering implementation contract

### 4.1 Data model and output fields

| Area | Required fields/records | 
| ----- | ----- | 
| Identity | Tax ID, taxpayer/residence status, relevant tax authority, assessment ID, version, currency | 
| Dates | Income/basis period, return assessment year, payroll year, policy ID/effective date, filing due and actual dates, payment due dates, service/extension/objection dates, calculation as-of date | 
| Income | Original/source amounts; assessable, `EMPLOYMENT_WITH_DEEMED_PAYE`, exempt, final-tax (including dividends, short-term securities interest, and **annuities**), out-of-scope and unresolved line items; linked evidence and legal rule IDs. **Support an array of multiple `EMPLOYMENT` entries (`employmentEntries[]`); each entry MUST include `employerName` (string, non-empty) and `payslipDocumentId` / `payslipUpload` (file metadata, MIME type, storage key, upload timestamp).** | 
| Gains | Asset/disposal records, basis/consideration, allowable cost, exemptions, CLO schedule, loss ledger and eligible capital allowances | 
| Deductions | Claimed, validated, rejected/pending amount and reason for every relief; rent allocation by year, share, evidence and cap | 
| Tax | Total income, chargeable income, per-band waterfall breakdown (`taxableInBand`, `rate`, `bandTax`), `taxCharge`, `deemedEmploymentTax`, other eligible credits, signed `taxDue`, status | 
| Payments | Credit IDs and payment/offset ledger, allocations, dates, refunds and set-off approvals; duplicate checks | 
| Compliance | Filing months in default, unpaid principal at due date, filing/payment penalties, interest and rate-table version, waivers, paid/outstanding charges | 
| Settlement | Potential credit, outstanding principal, known collectible subtotal, final collectible balance (nullable when pending), interest status and review status | 

### 4.2 Monetary arithmetic and determinism

* Preserve the existing integer-kobo interface (₦1 = 100 kobo). Use exact integers, BigInt or exact-decimal arithmetic; never IEEE floating-point for authoritative currency calculations.

* Represent rates as rational integers/basis points: 20% = 2000 bps; 15% = 1500 bps, etc.

* Accumulate exact rational tax across bands and round half-up to the nearest kobo at the `taxCharge` and `deemedEmploymentTax` totals.

* Validate numeric ranges, dates and required evidence. Reject any employment income entry missing `employerName` or `payslipDocumentId`.

### 4.3 Reference pseudocode (not deployed code)

```text
BAND_SCHEDULE = [
    { maxSlice:  800_000 NGN,   rate: 0.00 },
    { maxSlice:  2_200_000 NGN, rate: 0.15 },
    { maxSlice:  9_000_000 NGN, rate: 0.18 },
    { maxSlice: 13_000_000 NGN, rate: 0.21 },
    { maxSlice: 25_000_000 NGN, rate: 0.23 },
    { maxSlice: INFINITY,       rate: 0.25 }
]

calculateTaxCharge(amount, bandSchedule):
    remaining = max(0, amount)
    totalExactTax = 0
    for each band in bandSchedule:
        if remaining <= 0:
            break
        taxableInBand = min(remaining, band.maxSlice)
        totalExactTax = totalExactTax + (taxableInBand * band.rate)
        remaining = remaining - taxableInBand
    return roundMoney(totalExactTax)

calculateIndividualPIT(returnInput, policy, asOfDate):
    resolve basis periods, applicable regime, jurisdiction
    employmentLines = []
    for each incomeLine in returnInput.incomeLines:
        if incomeLine.sourceType == 'EMPLOYMENT':
            require non-empty incomeLine.employerName
            require valid incomeLine.payslipDocumentId
            employmentLines.append(incomeLine)
        else if incomeLine.sourceType in ['NG_DIVIDEND', 'SHORT_TERM_SEC_INTEREST', 'ANNUITY']:
            tag incomeLine as FINAL_TAX (disclosed, excluded from ordinary base)
        else:
            classify incomeLine, recording evidence and legal rule

    totalEmploymentAmount = sum(line.amount for line in employmentLines)
    if totalEmploymentAmount > 0 and qualifiesForMinimumWageExemption(totalEmploymentAmount, policy):
        tag all employmentLines as EXEMPT
        nonExemptEmploymentIncome = 0
    else:
        tag all employmentLines as EMPLOYMENT_WITH_DEEMED_PAYE
        nonExemptEmploymentIncome = totalEmploymentAmount

    deemedEmploymentTax = calculateTaxCharge(nonExemptEmploymentIncome, policy.bandSchedule)
    compute assessable source profits, gains, permitted losses and allowances
    totalIncome = nonExemptEmploymentIncome + ordinaryNonEmploymentIncome less permitted losses/allowances
    rent = computeValidatedAttributableRent(returnInput, policy)
    rentRelief = min(roundMoney(rent * 20 / 100), 500_000 NGN)
    otherReliefs = computeValidatedSection30Deductions(returnInput, policy)
    chargeableIncome = max(0, totalIncome - otherReliefs - rentRelief)
    taxCharge = calculateTaxCharge(chargeableIncome, policy.bandSchedule)
    otherCredits = validateAndDeduplicateEligibleNonPAYECredits(returnInput, policy)
    totalCredits = deemedEmploymentTax + otherCredits
    taxDue = taxCharge - totalCredits
    principalDue = max(0, taxDue)
    potentialCredit = max(0, -taxDue)
    determine filing penalties independently
    resolve payment obligations, paid amounts, due dates and defaults
    compute late payment penalty and applicable interest independently
    apply authorized waivers and reconcile paid charges
    derive outstanding principal and collectible balance
    flag material unresolved rules/evidence or interest as pending
    return traceable assessment breakdown with taxCharge, taxDue and ledger totals
```

### 4.4 UI/API acceptance requirements

1. **Multiple Employment Income Form Flow:** Allow the user to add **multiple Employment Income entries** (e.g., via an **"Add Another Employment"** button/repeater). For **each** entry, dynamically render and enforce:

   * **Employer Name** (text input, required),

   * **Employment Income Amount** (currency input, required), and

   * **Payslip Upload** (file upload accepting PDF/JPG/PNG, required).
     Prevent saving or submitting the return if **any** employment entry is missing its `employerName` or `payslipDocument`.

2. Clearly display the progressive band-by-band **Tax Charge** breakdown, **Less: Deemed Employment Tax (PAYE)**, other eligible credits, and the final **Tax Due**.

3. Display final-tax unearned income (dividends, short-term securities interest, and **annuities**) in the disclosed income summary with an explicit `FINAL_TAX` exclusion tag so taxpayers see why they are excluded from `Total Income`.

4. Display rent relief alongside eligible deductions before the chargeable-income subtotal; remove rent from post-tax deduction screens and bill formulas.

5. Show an explicit potential credit/refund review state for negative `TaxDue` balances; disable a negative payment demand.

6. Display filing penalties and payment penalties separately, with distinct dates and outstanding principal.

## 5. Minimum regression and acceptance cases

All inputs below are ordinary chargeable income, unless specifically stated. Units: NGN.

| ID | Input or condition | Expected result | 
| ----- | ----- | ----- | 
| PIT-001 | Chargeable income = 0 / 800,000 | Tax Charge = 0 | 
| PIT-002 | Chargeable income = 800,001 | Tax Charge = 0.15 | 
| PIT-003 | Chargeable income = 3,000,000 | Tax Charge = 330,000 | 
| PIT-004 | Chargeable income = 3,000,001 | Tax Charge = 330,000.18 | 
| PIT-005 | Chargeable income = 12,000,000 | Tax Charge = 1,950,000 | 
| PIT-006 | Chargeable income = 12,000,001 | Tax Charge = 1,950,000.21 | 
| PIT-007 | Chargeable income = 25,000,000 | Tax Charge = 4,680,000 | 
| PIT-008 | Chargeable income = 25,000,001 | Tax Charge = 4,680,000.23 | 
| PIT-009 | Chargeable income = 50,000,000 | Tax Charge = 10,430,000 | 
| PIT-010 | Chargeable income = 50,000,001 | Tax Charge = 10,430,000.25 | 
| PIT-011 | Chargeable income = 60,000,000 | Tax Charge = 12,930,000 | 
| PIT-012 | Non-employment gross 5m, qualifying other deductions 400k, rent 1m, no credits | Rent relief 200k; chargeable income 4.4m; Tax Charge = 582,000; Tax Due = 582,000 | 
| PIT-013 | Rent = 2,500,000 / 2,500,001 / 3,000,000 | Relief capped at 500,000 | 
| PIT-014 | Rent 2m covering 24 months equally, 12 months in target year | Eligible rent 1m, relief 200k | 
| PIT-015 | Joint rent 2m, 40% taxpayer share | Relief 160k | 
| PIT-016 | Duplicate rent claims or unsupported rent changes | No duplicate relief; revalidate | 
| PIT-017 | Valid full-year minimum wage employment 840,000 (Employer Name + Payslip) | Exempt 840k; Tax Charge = 0; Tax Due = 0 | 
| PIT-018 | Same qualifying employee has 1m ordinary non-employment income | Tax Charge = 30,000; Tax Due = 30,000 | 
| PIT-019 | Non-employment chargeable income 840,000 | Tax Charge = 6,000; Tax Due = 6,000 | 
| PIT-020 | Qualifying CLO = 50m / 60m | Chargeable CLO gain 0 / 10m | 
| PIT-021 | Nigerian dividend and short-term securities interest with confirmed final WHT | Fully disclosed, excluded from ordinary base; final WHT excluded from ordinary credits | 
| PIT-022 | Qualifying PRA pension/retirement benefit | Disclosed and exempt | 
| PIT-023 | Annuity receipt 500k | Disclosed and excluded from ordinary base (`FINAL_TAX`), same as dividends and short-term securities interest; final tax not credited | 
| PIT-024 | Digital asset loss plus salary/business income only | Loss not deducted against salary/business income | 
| PIT-025 | Total income 100k; eligible personal deductions 120k | Chargeable income = 0; Tax Charge = 0; Tax Due = 0 | 
| PIT-026 | Scenario A (5m salary → 690k deemed tax; 12.1m other) | Chargeable income 14,383,750; Tax Charge 2,450,587.50; Tax Due 1,410,587.50 | 
| PIT-027 | Scenario B (15m salary → 2.58m deemed tax; 500k annuity excluded) | Chargeable income 27,500,000; Tax Charge 5,255,000; Tax Due 1,775,000 | 
| PIT-028 | Scenario C | Signed Tax Due −1,207,500; separate late-filing charge 200,000; no default on principal | 
| PIT-029 | Scenario D | Tax Charge / Tax Due 1,950,000; Filing 200k; payment penalty 195,000; known subtotal 2,345,000; interest additional | 
| PIT-030 | Valid return filed March 31 / April 1 / May 1 / June 15, 2027 | Filing penalty 0 / 100k / 150k / 200k, respectively, absent extension | 
| PIT-031 | Timely filing; principal 1m wholly unpaid at lawful due date | Filing penalty 0; payment penalty 100k; applicable interest | 
| PIT-032 | Late filing; 1m principal fully paid by lawful due date | Filing penalty only; no payment penalty or interest | 
| PIT-033 | 1m principal, 400k post-assessment payment by due date, no others | Unpaid principal 600k; payment penalty 60k; interest calculated on applicable unpaid timeline | 
| PIT-034 | Approved payment extension missed | Default calculation refers to original payment due date under s. 49(6) | 
| PIT-035 | Interest configuration not approved | Interest pending; known subtotal only; final total unavailable | 
| PIT-036 | Duplicate WHT/payment credit ID | Credit not applied twice; review required for conflicting data | 
| PIT-037 | Authorized partial penalty waiver | Only approved amount remitted, with audit evidence; underlying signed Tax Due unchanged | 
| PIT-038 | Same snapshot recalculated multiple times | Identical output, no duplicate charge or waiver | 
| PIT-039 | Historical/pre-2026 or transitional source periods | Select approved applicable regime; no forced use of new rates solely by filing date | 
| PIT-040 | Chargeable income 800,000.10 | Exact Tax Charge 0.015 rounded half-up to ₦0.02 under proposed convention | 
| PIT-041 | Principal already covered by verified credits and/or payments by due date | No late-payment penalty or interest; filing compliance assessed independently | 
| PIT-042 | Employment income selected with missing `employerName` or missing `payslipDocument` | Validation error (`EVIDENCE_REQUIRED`); submission blocked | 
| PIT-043 | Single employment income 1,000,000 (Employer Name + Payslip), no other income | Tax Charge = 30,000; DeemedEmploymentTax = 30,000; Tax Due = 0 (`NIL_BALANCE`) | 
| PIT-044 | Employment income 1,000,000 + Business profit 2,000,000 (no reliefs/other credits) | Total income = 3,000,000; Tax Charge = 330,000; DeemedEmploymentTax = 30,000; Tax Due = 300,000 | 
| PIT-045 | Multiple employments: Employer A 600k (with payslip) + Employer B 400k (with payslip), no other income | Aggregate employment = 1,000,000; Tax Charge = 30,000; DeemedEmploymentTax = 30,000; Tax Due = 0 (`NIL_BALANCE`) | 
| PIT-046 | Multiple employments: Employer A 600k (valid) + Employer B 400k (missing payslip or employer name) | Validation error (`EVIDENCE_REQUIRED`) on Employer B; submission blocked | 

## 6. Change log and release gates

| Correction | Engineering acceptance requirement | 
| ----- | ----- | 
| Remaining-balance waterfall PIT bands | Implement sequential remaining-balance bands (`First ₦800k`, `Next ₦2.2m`, `Next ₦9m`, `Next ₦13m`, `Next ₦25m`, `Remaining balance` at 0%, 15%, 18%, 21%, 23%, 25%). | 
| Annuities final-tax exclusion | Tag annuity receipts as `FINAL_TAX` (disclosed, excluded from ordinary PIT base, no credit reuse), matching dividends and short-term securities interest. | 
| Multiple Employment Income entries | Support adding multiple `EMPLOYMENT` entries; enforce `employerName` + `payslipDocument` on **each** entry; aggregate non-exempt employment income to compute `DeemedEmploymentTax`. | 
| Tax Charge & Tax Due | Compute `TaxCharge` via the remaining-balance waterfall and replace `NetAssessmentBalance` with `TaxDue = TaxCharge − DeemedEmploymentTax − OtherEligibleCredits`. | 
| Rent relief moved before bands | Remove all post-tax rent subtraction; reproduce A/B and rent boundary tests. | 
| Period terminology | Separate basis/income year, return assessment year, payroll year, effective regime and dates. | 
| Independent compliance | Implement distinct filing and payment rules, effective dates, defaults, partial payments, interest and waivers. | 
| Gold fixtures | Update automated test suite to match Revision 2.6 fixtures (`PIT-001` through `PIT-046`). | 

## 7. Statutory sources

1. **Nigeria Tax Act, 2025**, particularly ss. 22–32, Part VIII (ss. 34, 50–51), s. 58 and Fourth Schedule, and s. 163. [National Assembly — Act](https://www.nass.gov.ng/documents/download/11249) · [LIRS — Gazette](https://www.lirs.gov.ng/assets/docs/Gazette%20-%20NIGERIA%20TAX%20ACT%2C%202025.pdf)

2. **Nigeria Tax Administration Act, 2025**, particularly ss. 13, 34, 49, 51, 55, 65–67, 101, and 124. [National Assembly — Act](https://nass.gov.ng/documents/download/11250-1)

3. **Joint Revenue Board, Personal Income Tax Guidelines, 2026**, §§8–15 and Appendices 1–2. [JRB release](https://www.jrb.gov.ng/media-centre/jrb-releases-personal-income-tax-guidelines-2026) · [Full guidelines PDF](https://cms-api.jrb.gov.ng/api/news-document-assets/file/2026-pit-guidelines-TJG3n9-T%20%281%29.pdf)

4. **Lagos State Internal Revenue Service**, [2026 individual annual returns filing notice](https://www.lirs.gov.ng/assets/docs/Ind_tax_returns_2026.pdf) and [Tax FAQs](https://lirs.gov.ng/faq).