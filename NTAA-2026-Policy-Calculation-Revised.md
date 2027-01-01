# NTAA 2025 / NTA 2025 — 2026 Personal Income Tax Policy & Calculation Specification

**Project:** Buffalo — Individual Personal Income Tax (PIT) / Self-Assessment  
**Document version:** 2.0 (revised calculation specification)  
**Revision date:** 1 January 2027  
**Policy effective date:** 1 January 2026  
**Policy regime:** `NTAA_2025_2026` (retain existing identifier if required for backwards compatibility)  
**Example income reporting period:** 1 January – 31 December 2026  
**Example annual return assessment/filing year:** 2027  
**Ordinary annual return filing deadline for the 2026 income period:** 31 March 2027  
**Target implementation references:** `server/taxEngine.ts` · `shared/money.ts` (as identified in the original specification; source code not inspected)  
**Currency and precision:** NGN (₦); exact integer kobo arithmetic; 100 kobo = ₦1  
**Status:** Revised implementation baseline — subject to statutory policy-owner approval and engineering/QA verification before production use.

---

## 1. Purpose and scope

This specification defines the correct calculation of individual PIT under the Nigeria Tax Act, 2025 (NTA) and the Nigeria Tax Administration Act, 2025 (NTAA), taking account of the Joint Revenue Board's 2026 Personal Income Tax Guidelines and relevant Lagos State Internal Revenue Service (LIRS) guidance.

It covers income classification, statutory exemptions, chargeable gains, adjustments, eligible deductions, graduated tax rates, remittance credits, debit/nil/credit assessment outcomes, late-filing penalties, late-payment penalties and interest. It does not specify the full administration of corporate income tax, withholding obligations of a withholding agent, presumptive tax, non-resident special regimes or refund processing.

**Normative language:** MUST and MUST NOT indicate mandatory requirements for the proposed implementation. An item marked **Policy confirmation required** must be approved by the competent tax authority before automated final assessments or enforcement use it. Engineering conventions are not themselves statutory requirements.

### 1.1 Source hierarchy and policy governance

1. Applicable legislation and authoritative gazetted/certified text of the NTA and NTAA.
2. Applicable regulations, orders and formally issued tax-administration guidelines, including JRB guidance.
3. Relevant tax authority directives and operational procedures, within the scope permitted by law.
4. Approved Buffalo business rules and engineering implementation conventions.

If these conflict, the system must not retain legacy behaviour merely because it exists. Escalate the conflict to the tax policy owner. Record the authoritative source, version, effective date, approval and change history.

### 1.2 Changes from the original specification

| Area | Revised treatment |
|---|---|
| Rent relief | Deduct from total income before applying the graduated tax rates; never deduct the relief amount directly from tax payable. |
| Rent evidence | Validate actual qualifying rent, tenant share and relevant-year allocation; allow more than one document or payment and prorate multi-year rent. |
| CRA | No CRA under the new regime. |
| Minimum wage | Exempt qualifying employment income; assess other income on its own statutory treatment. Do not use an unconditional zero-tax shortcut for mixed income. |
| Pension / gratuity | Exclude qualifying statutory retirement benefits; classify other payments according to law. |
| Annuity | Do not exclude all annuity receipts; distinguish taxable receipts, exempt retirement benefits, and eligible annuity/premium deductions. |
| Compensation for loss of office | Exempt the qualifying amount up to ₦50 million; classify excess as chargeable gain and include it once in the individual tax base. |
| Investment income | Apply exemptions and final-tax treatment based on product, issuer, residency, withholding and evidence, including qualifying corporate bonds. |
| Gains / adjustments | Apply asset-specific rules and lawful loss/capital allowance restrictions; prevent duplicate deductions. |
| Credits | Deduct verified eligible credits only after computing tax; exclude final-tax WHT from ordinary PIT credits. |
| Negative balances | Preserve signed assessment balance; separate credit/refund position from amount collectible. |
| Penalties | Separate filing default (NTAA §101) from payment default and interest (NTAA §65). |
| Filing year | Store income/basis period, return assessment year and policy regime separately. |
| Worked scenarios | Recomputed with corrected operations and expressly stated assumptions. |

---

## 2. Statutory policy overview

| Policy element | Required treatment | Legal / administrative basis |
|---|---|---|
| Annual return | Every taxable individual must submit the prescribed annual return, including where no tax is due; support simplified returns where prescribed. | NTAA §§13–15, 34; JRB PIT Guidelines §§11 and relevant appendices |
| Registration and jurisdiction | Valid Tax ID and correct relevant tax authority; apply residency and jurisdiction rules and applicable statutory exceptions. | NTAA §§3–8 and First Schedule |
| Return due date | Ordinary annual self-assessment return due by 31 March of the return assessment year for the preceding income/basis period, subject to lawful extensions or applicable special procedures. | NTAA §13; JRB Guidelines §11; LIRS guidance |
| Payment due date | For ordinary self-assessment, tax due is payable by the applicable filing due date; other assessments may have a different statutory payment due date or an authorised extension. | NTAA §49 |
| CRA | ₦0 under the NTA 2025 regime; do not apply legacy CRA alongside the new deductions and bands. | NTA §§28–32 and Fourth Schedule; LIRS FAQ |
| Qualifying minimum-wage employment income | Exempt employment income at or below applicable national minimum wage. Current full-year reference: ₦70,000/month × 12 = ₦840,000 for a full year at that wage. | NTA §§58, 163(1)(t); Minimum Wage Act as amended; JRB simplified exempt-employee return |
| Eligible deductions | Qualifying NHF, NHIS, pension, owner-occupied housing loan interest, life insurance/deferred annuity premiums, and rent relief. | NTA §§30–32; JRB Guidelines §§8–9 |
| Rent relief | 20% of qualifying annual rent actually paid and attributable to the relevant period, capped at ₦500,000 per eligible individual; deduct before tax. | NTA §30(2)(a)(vi); JRB Guidelines §9 and Appendix 1 |
| Loss-of-office compensation | Exempt qualifying compensation to ₦50 million; excess is a chargeable gain; recognise qualifying source deductions. | NTA §§50, 163(1)(l); JRB Guidelines §15 |
| Income exemptions / final tax | Classify under the NTA and NTAA; excluded income and its final tax must not be counted again. | NTA §§28, 163; NTAA §51 |
| Individual tax rates | Apply the six progressive bands in the Fourth Schedule to chargeable income. | NTA §58 and Fourth Schedule |
| Self-assessment balance | May be positive, nil or negative. | NTAA §34(2) |
| Refund or set-off | Excess tax is subject to verification/audit, authority decision and statutory refund/set-off process; no automatic cash refund. | NTAA §55 |
| Failure to file | ₦100,000 for first month of default, plus ₦50,000 for each subsequent month the failure continues. | NTAA §101 |
| Non-payment | Applicable 10% addition to unpaid tax, plus statutory interest, based on payment default rather than filing default. | NTAA §§49, 65–67 |
| Penalty/interest remission | Apply only authorised whole or partial remission recorded by competent authority. | NTAA §66 |
| False declaration | Statutory administrative penalty of ₦1 million or, upon conviction, prescribed fine of ₦1 million, imprisonment up to three years, or both, with applicable recovery of underpaid tax or overpayment/refund. Do not impose criminal sanctions via the tax engine. | NTAA §§33(4), 124 |

### 2.1 Period, regime and jurisdiction model

The income year, annual return year and regime are not interchangeable. The system MUST retain both the income/basis period and the return assessment/filing year.

| Income reporting period | Annual return assessment/filing year | Normal return deadline |
|---|---:|---|
| 1 Jan – 31 Dec 2025 | 2026 | 31 March 2026 |
| 1 Jan – 31 Dec 2026 | 2027 | 31 March 2027 |
| 1 Jan – 31 Dec 2027 | 2028 | 31 March 2028 (subject to law/guidance then in force) |

The table represents the ordinary annual-return convention. Actual-year employment/PAYE treatment, the basis period for business income, applicable rules during the transition from PITA to NTA, and the assessment period used in the relevant authority's prescribed forms must be resolved separately. In particular, annual returns filed in 2026 in respect of 2025 income must not automatically recalculate that income using 2026 rates merely because the submission year is 2026.

Required model fields (names illustrative):

- `taxpayerId`, residency status, relevant tax authority/jurisdiction;
- `incomePeriodStart`, `incomePeriodEnd`, `returnAssessmentYear`, `assessmentPeriodType` (e.g. actual-year PAYE, annual return);
- `taxRegimeId`, `policyVersion`, `policyEffectiveDate`;
- `statutoryFilingDueDate`, `effectiveFilingDueDate`, `statutoryPaymentDueDate`, `effectivePaymentDueDate`, and authorised extension evidence;
- `filedAt`, `assessmentIssuedAt`, payment/credit effective dates, `calculationAsOf`;
- source-specific basis periods and applicable rules.

For ordinary annual returns for calendar income year Y, the ordinary return deadline is 31 March of Y+1. **Do not derive the applicable tax rates from the filing date or return assessment year alone.**

Use the relevant authority's jurisdiction rules; do not hard-code all individuals to a State IRS if a different authority is competent.

---

## 3. End-to-end calculation model

~~~mermaid
flowchart TD
    A[Capture all declared income and evidence] --> B[Resolve period, regime, jurisdiction and residency]
    B --> C[Classify income: taxable, exempt, final-tax, unresolved]
    C --> D[Determine assessable profits and chargeable gains]
    D --> E[Apply permitted losses, allowances and adjustments once]
    E --> F[Determine total income]
    F --> G[Deduct validated eligible personal deductions including rent relief]
    G --> H[Determine non-negative chargeable income]
    H --> I[Apply progressive PIT bands]
    I --> J[Deduct admitted WHT, PAYE and eligible remittances once]
    J --> K[Signed net assessment balance]
    K --> L[Debit, nil or credit classification]
    L --> M[Independently assess filing default]
    L --> N[Independently assess payment default and interest from ledger]
    M --> O[Apply authorised remissions]
    N --> O
    O --> P[Return assessment, credit position and collectible balance]
~~~

### Step 1 — Declare and classify all income

Capture all income streams, including:

- Employment: salary, wages, allowances, bonuses, commissions, benefits in kind, fees, director remuneration, and other employment benefits.
- Trade/business/profession/vocation: revenue, assessable profit and allowable expenses where applicable; consultancy, contracts and profit shares.
- Investment/other income: interest, dividends, royalties, rents, discounts, annuities, family/trust/estate income; grants, honoraria, awards, prizes and other payments that fall within chargeable income.
- Foreign-source income, pensions, gratuities, redundancy/terminal payments, and proceeds and gains from disposal of assets (including securities, monetary instruments and digital assets).

Declare exempt and final-tax income as well as ordinary taxable income; exclusion from progressive PIT does not mean exclusion from reporting.

Each income line MUST have a unique ID and classification, amount, income source, tax basis period, source/jurisdiction, supporting evidence, statutory basis and, where applicable, withholding/credit references.

| Classification | Included in progressive PIT base? |
|---|---|
| `ORDINARY_TAXABLE` — taxable income or assessable profit | Yes |
| `CHARGEABLE_GAIN` — net statutory chargeable gain | Yes, once |
| `STATUTORY_EXEMPT` | No |
| `FINAL_TAX_AT_SOURCE` | No further regular PIT |
| `OUT_OF_SCOPE` — not taxable under the applicable rule | No |
| `PENDING_CLASSIFICATION` | Do not finalise assessment until resolved; preview clearly labelled provisional |

Recognise deductions and taxable bases per source. Do not classify every custom income receipt, gift, reimbursement, transfer or non-income inflow as taxable solely because it was received. For example, a gift that is in substance remuneration or business income must be classified accordingly; a genuine gratuitous transfer requires its own legal classification. Do not assume all gifts or awards are automatically exempt either.

**Foreign-source income:** residents are generally assessable on worldwide income under NTA §12, subject to statutory exemptions and applicable double-tax relief. Qualifying foreign dividend, interest, rent or royalty brought into Nigeria through approved channels must be considered under §163(1)(s). Non-residents and treaty cases must be resolved under their applicable source/final-tax rules. Do not include every foreign receipt unconditionally.

**Benefits in kind:** determine taxable value using NTA rules and JRB §10, including appropriate valuation of employer-provided assets and accommodation and exclusion of qualifying work-related benefits. Do not add asset purchase price as an ordinary salary amount.

### Step 2 — Apply income exemptions and final-tax treatment

#### 2.1 National minimum wage

Qualifying employment income at or below the national minimum wage is exempt under NTA §163(1)(t). Use the applicable statutory minimum wage for the period and approved employment-income qualification rules.

For a full-year employee whose qualifying gross employment income is ₦840,000 (₦70,000 per month for 12 months):

```
Exempt employment income = ₦840,000
Taxable employment income from this source = ₦0
```

The ₦800,000 zero-rate band is a separate rule applied to chargeable income and must not be confused with the minimum-wage exemption.

For mixed income, retain the exemption for employment income that satisfies the statutory conditions, and separately classify other sources. Do not set the whole assessment to zero merely because a taxpayer has qualifying minimum-wage earnings. Conversely, do not automatically revoke the employment exemption solely because other income exists.

**Policy confirmation required:** detailed multi-employer, short-period, irregular wage/allowance, and mid-year minimum wage change rules must follow approved guidance; do not use a flat annual ₦840,000 comparison for every partial-year or multi-employer case.

#### 2.2 Pension, gratuities, retirement benefits, annuities

- Exclude retirement receipts qualifying for NTA §163(1)(i), including pension or gratuity granted in accordance with the Pension Reform Act; assess other exempt categories under §163 as applicable.
- Do not treat all pension, gratuity or terminal payments as automatically taxable or automatically exempt.
- Annuity income is potentially chargeable (NTA §4); retain it in taxable income unless a supported exemption or other non-taxable classification applies.
- Premiums or qualifying deferred-annuity payments made by the taxpayer are a separate eligible deduction under §30(2)(a)(v); do not confuse these with annuity income received.

#### 2.3 Compensation for loss of office/employment (CLO)

NTA §50 and §163(1)(l) govern qualifying compensation for loss of office. Ordinary salary arrears, bonus, remuneration or non-qualifying terminal payments do not receive this exemption merely because they are paid at termination.

For eligible compensation (CLO), after verification that the amount is qualifying and that the statutory threshold has not been duplicated:

```
ExemptCLO = min(QualifyingCLO, ₦50,000,000)
ChargeableCLOGain = max(0, QualifyingCLO - ₦50,000,000)
```

Include the chargeable excess once in the chargeable gains component of the individual's PIT base. Do not also add it to earned income. Record source deductions payable/withheld on the compensation under §50(3)–(4); reconcile admissible credits with the individual's tax computation without double counting.

**Examples:** ₦49m or ₦50m qualifying CLO → ₦0 chargeable gain; ₦60m qualifying CLO → ₦10m chargeable gain.

#### 2.4 Investment income

Treat final-tax-at-source income separately from exempt income. Exclusion from further regular PIT depends on meeting the applicable statutory conditions, not just the field name.

| Income source | Treatment | Authority |
|---|---|---|
| Dividend distributed by a Nigerian company where qualifying prescribed tax has been deducted | Franked investment income; no further regular PIT | NTAA §51(3); NTA §28(2)(b)(iv) |
| Interest on short-term securities where qualifying tax has been deducted | Final tax; no further regular PIT | NTAA §51(5) |
| Interest on corporate bonds where qualifying tax has been deducted | Final tax; no further regular PIT | NTAA §51(5) |
| Income from qualifying Federal or State Government bonds | Exempt | NTA §163(1)(n) |
| Other interest, including long-term instruments | Include only if taxable after instrument, issuer, residency and exemption checks; maturity alone is not determinative | NTA §§4, 28, 163; NTAA §51 |
| Foreign dividends, interest, rents or royalties | Test the applicable residency, remittance and other exemption rules; do not assume Nigerian-company franked status | NTA §§12, 163(1)(s) |
| Other income (royalties, rents, business profits, family/estate income) | Include in ordinary taxable income when legally chargeable; consider special/final-tax provisions | NTA §4; NTAA §51 |

If withholding evidence or another necessary condition for final-tax treatment is unresolved, route for review; do not silently exclude or double tax the income. A tax deduction that represents final tax on excluded income cannot also offset ordinary PIT. Do not label all investments as FII solely from their product name; retain detailed classifications.

### Step 3 — Determine chargeable gains and permitted losses

Under NTA §28(2)(a)(v) and Part VIII of Chapter Two, include **chargeable gains**, not gross disposal proceeds, in individual income.

For each disposal, calculate the gain using the legally applicable consideration (including deeming/apportionment rules), allowable acquisition cost, qualifying enhancement and incidental expenses, and asset-specific exemptions.

```
GainBeforeExemption = StatutoryDisposalConsideration - AllowableCostBasis - AllowableDisposalCosts
ChargeableGain = gain determined under the relevant NTA disposal provisions, after applicable exemptions
```

A loss is retained separately for lawful use; do not discard losses by flooring each transaction prematurely or deduct a loss twice. Examples of rules the capital gains sub-engine must support:

- Qualifying Nigerian shares: §34(1)(a) includes the exemption where aggregate proceeds are below ₦150m and chargeable gain does not exceed ₦10m in a 12-month period, and qualifying reinvestment/lending provisions. Track aggregate transactions and partially exempt proceeds where applicable.
- Principal private residence: apply §51 conditions and the once-in-a-lifetime restriction.
- Personal chattels and qualifying private-use motor vehicles: apply §§52–53, including asset counts, thresholds and connected-disposal controls.
- Gifts: apply §54 where the statutory asset disposal conditions are met.
- Digital/virtual assets: include chargeable gains with distinct loss categorisation. Restrict digital/virtual asset losses to the permitted digital/virtual asset gains/profits under §28 and related provisions.
- CLO excess from Step 2.3: add once as chargeable gain.

```
TotalChargeableGains = sum(positive chargeable gains determined by source, including taxable CLO excess)
AllowedGainLossOffset = losses legally available and allocated to permitted sources/periods
```

Do not mechanically subtract all entered capital losses from all income. Retain loss balances and carried-forward amounts where statutory conditions apply. The capital gains sub-engine or approved adjudication must return the chargeable amounts and allowable losses, with rule references; require review if unsupported asset rules are encountered.

### Step 4 — Determine total income after permitted adjustments

Use the NTA §28 model: aggregate assessable business profits, employment income, investment/other income and chargeable gains, then deduct statutory exemptions/final-tax income and allowable losses/capital allowances as applicable.

For implementation, use either gross aggregate less exclusions, or already-classified net taxable components. **Never perform both exclusion operations on the same income.**

Recommended reconciliation:

```
TaxableEmployment = sum(taxable employment lines after source-specific exemptions)
TaxableBusiness = sum(assessable business/professional profits before separate loss/capital allowances)
TaxableInvestmentAndOther = sum(ordinary taxable investment and other income)
TotalChargeableGains = sum(chargeable gains, including chargeable CLO)

AggregateTaxBase = TaxableEmployment
                 + TaxableBusiness
                 + TaxableInvestmentAndOther
                 + TotalChargeableGains

TotalIncome = AggregateTaxBase
            + PermittedAddBacksAndBalancingChargesNotAlreadyIncluded
            - PermittedBusinessDeductionsAndBalancingAllowancesNotAlreadyIncluded
            - AllowedLossOffsets
            - AllowedCapitalAllowancesNotAlreadyIncluded
```

An already net assessable business profit must not be adjusted again for expenses or allowances already used. Apply only authorised and source-permitted amounts, with allocation/carry-forward rules. Revenue/turnover is not the same as profit. The existing Adjustments, Assets and Support Staff workflows can remain as capture mechanisms but their computational effects must be validated against the NTA; no blanket continuation of legacy tax treatment.

Retain an itemised reconciliation of gross declared amounts, taxable/exempt/final-tax components, gains, losses and permissible adjustments for the assessment record.

### Step 5 — Apply eligible deductions, including rent relief

The chargeable income calculation MUST deduct eligible personal deductions **before** applying any PIT band.

#### 5.1 Other statutory personal deductions

| Deduction | Validation rule |
|---|---|
| NHF | Actual qualifying individual contribution. |
| NHIS | Actual eligible contributions deducted/paid and remitted, with required evidence. |
| Pension/NPS — statutory and any qualifying voluntary portion | Actual qualifying individual contributions under the Pension Reform Act and relevant conditions, admitted against evidence; no arbitrary or duplicated amount. |
| Owner-occupied residential housing loan interest | Eligible interest only; exclude principal, rental/commercial property amounts and unsupported claims. |
| Qualifying life insurance / deferred annuity | Actual qualifying premium or annuity paid for the taxpayer or spouse in the preceding year of assessment, consistently with §30(2)(a)(v) and JRB §8.5. |
| Other deductions | Only where a specific statutory basis and applicable period/eligibility are established; no generic unrestricted deduction field. |
| CRA | ₦0 for this regime. |

```
OtherEligibleDeductions = EligibleNHF + EligibleNHIS + EligiblePension
                        + EligibleOwnerOccupiedHousingLoanInterest
                        + EligibleLifeInsuranceOrDeferredAnnuity
                        + OtherSpecificallyAuthorisedEligibleDeductions
```

Claims must satisfy the prescribed claim and evidence requirements (NTA §§31–32). Keep declared, pending, admitted, rejected and amended amounts distinct. Do not admit the same contribution in several fields, as an employer deduction and then an individual deduction, or as both a business and personal deduction.

#### 5.2 Rent relief: qualifying amount and evidence

**Rule:** 20% of admitted annual rent paid by the individual and attributable to the relevant year, capped at ₦500,000 for that individual.

```
RentRelief = min(20% × EligibleAnnualRentPaid, ₦500,000)
```

Eligibility is reviewed against the actual amount paid, tenant identity, tenancy share, relevant period, landlord and property details, and acceptable documentary/transaction evidence in accordance with NTA §§30–32 and JRB §9.

Capture at minimum:

- Legal tenant name and taxpayer identifier.
- Payment amount and date; tenancy start/end or rental period covered.
- Taxpayer's share for shared tenancy (with agreed allocation and supporting evidence).
- Landlord full name and at least one required identifier/contact (mobile number, Tax ID or NIN); property address.
- Receipt, tenancy agreement, bank/payment records or other evidence accepted by the relevant tax authority.
- Calculated eligible amount for the year, evidence status, approving officer/system rule, approval date, source references and rejection reason where relevant.

**Do not impose a single exact receipt-to-declaration amount equality as a universal statutory test.** Reconcile all payments and their period/tenant allocations. A receipt may legitimately exceed the relevant-year amount, or several receipts may support one claim. Apply any additional approved authority-specific evidence requirements, not unsupported blanket exclusions.

For a shared tenancy covering multiple calendar years, use the claimant's actual paid share for the relevant tenancy periods, and proportionately allocate each payment to the relevant year (JRB §9).

For equal monthly occupation and payments covering whole months:

```
EligibleRentForPayment = TaxpayerPaidShare × (EligibleMonthsInYear / TotalMonthsCovered)
EligibleAnnualRentPaid = sum(verified non-overlapping allocations for the relevant year)
RentRelief = min(0.20 × EligibleAnnualRentPaid, ₦500,000)
```

For part-month/non-uniform payment periods use the relevant authority-approved allocation method, documenting the convention. Do not round individual fractions prematurely; reconcile allocated kobo across periods and allow audited residual handling.

| Verified rent situation | Eligible annual rent | Annual rent relief |
|---|---:|---:|
| ₦1m paid for Jan–Dec 2026 | ₦1,000,000 | ₦200,000 |
| ₦2m for Jan 2026–Dec 2027, 24 equal months; 2026 portion | ₦1,000,000 | ₦200,000 |
| ₦2m shared equally by two eligible tenants for 12 months; one claimant | ₦1,000,000 | ₦200,000 |
| ₦2.5m eligible annual rent | ₦2,500,000 | ₦500,000 |
| ₦3m eligible annual rent | ₦3,000,000 | ₦500,000 |
| No eligible rent paid | ₦0 | ₦0 |

**Evidence lifecycle (proposed operational control):**

- `NOT_CLAIMED`: admitted rent = ₦0.
- `PENDING_REVIEW`: do not silently treat the claim as final approved or rejected; display provisional calculation and pending relief. The authorised filing workflow must specify whether submission pending review or later amendment is permitted.
- `ADMITTED_FULL` / `ADMITTED_PARTIAL`: compute on admitted rent, showing the actual allocation/reason.
- `REJECTED`: admitted rent = ₦0, with documented basis.
- If a claim or supporting evidence is materially edited, invalidate the affected approval and re-evaluate that claim.
- Prevent duplicate use across claims, PAYE/annual reconciliation, overlapping periods or duplicate payment IDs; apply the annual cap once across all admitted rent allocations for a taxpayer for the relevant period. Reconciliation of previous PAYE relief must not duplicate the same benefit.

**Rent relief is not a tax credit, a cash benefit or a refund.** A taxpayer cannot create a negative tax balance merely by claiming rent relief.

#### 5.3 Chargeable income

```
TotalEligibleDeductions = OtherEligibleDeductions + RentRelief
ChargeableIncome = max(0, TotalIncome - TotalEligibleDeductions)
```

The floor applies to the input to the progressive tax calculation, not to a signed net assessment balance after valid credits. Preserve underlying losses/unused deductions separately where the law permits carry-forward; do not create carry-forward of personal relief automatically.

### Step 6 — Compute graduated PIT liability

Apply NTA §58 and the Fourth Schedule to chargeable income after all authorised deductions and exemptions, including rent relief.

| Band | Chargeable income interval | Width | Marginal rate | Maximum tax in band | Cumulative tax at band ceiling |
|---|---|---:|---:|---:|---:|
| 1 | ₦0–₦800,000 | ₦800,000 | 0% | ₦0 | ₦0 |
| 2 | Above ₦800,000 to ₦3m | ₦2,200,000 | 15% | ₦330,000 | ₦330,000 |
| 3 | Above ₦3m to ₦12m | ₦9,000,000 | 18% | ₦1,620,000 | ₦1,950,000 |
| 4 | Above ₦12m to ₦25m | ₦13,000,000 | 21% | ₦2,730,000 | ₦4,680,000 |
| 5 | Above ₦25m to ₦50m | ₦25,000,000 | 23% | ₦5,750,000 | ₦10,430,000 |
| 6 | Above ₦50m | Unbounded | 25% | Unbounded | ₦10,430,000 + 25% × excess |

Let C be chargeable income, L the lower threshold, W the band width, and r the rate.

```
AmountInBand = min(max(C - L, 0), W)
TaxInBand = AmountInBand × r
ComputedPIT = sum(TaxInBand for all bands)
```

For the unbounded last band: `AmountInBand = max(C - ₦50,000,000, 0)`.

Equivalent piecewise formula (amounts in naira):

| Chargeable income C | Annual PIT |
|---|---|
| C ≤ 800,000 | 0 |
| 800,000 < C ≤ 3,000,000 | 0.15 × (C − 800,000) |
| 3,000,000 < C ≤ 12,000,000 | 330,000 + 0.18 × (C − 3,000,000) |
| 12,000,000 < C ≤ 25,000,000 | 1,950,000 + 0.21 × (C − 12,000,000) |
| 25,000,000 < C ≤ 50,000,000 | 4,680,000 + 0.23 × (C − 25,000,000) |
| C > 50,000,000 | 10,430,000 + 0.25 × (C − 50,000,000) |

Do not apply a marginal rate to the entire tax base. Do not add the 0% band as a further deduction.

### Step 7 — Apply eligible post-tax credits and classify assessment

Credits are offsets against the computed tax, not income deductions. Apply only admitted and attributable credits; match Tax ID, source, relevant tax period, tax type, jurisdiction and transaction/receipt identity.

```
TotalAdmittedCredits = EligibleWHTCredits + EligiblePAYECredits
                     + EligibleDirectAssessmentRemittances
                     + OtherLegallyAdmittedTaxCredits

NetAssessmentBalance = ComputedPIT - TotalAdmittedCredits
TaxPrincipalDue = max(0, NetAssessmentBalance)
CreditPosition = max(0, -NetAssessmentBalance)
```

WHT credits may be applied before PAYE/direct remittances as a presentation convention. The total is additive; this order is not a statutory condition for calculating the aggregate net balance.

Controls:

- Final tax on excluded (franked or other final-tax) income must not be used as an ordinary PIT credit.
- Match and deduplicate receipts/credit notes, including PAYE records and direct remittances. Do not deduct the same payment from both `TotalAdmittedCredits` and subsequent debt settlement.
- LIRS guidance, applying the Deduction at Source (Withholding) Regulations 2024, recognises an appropriate prescribed deduction receipt even where the withholding agent has failed to remit; do not make the beneficiary automatically bear the agent's remittance default. Retain the evidence and reconcile to the applicable regulatory rules.
- Subject foreign tax credits or treaty relief to legal eligibility and limits; do not treat every foreign tax payment as a domestic WHT credit.
- Unverified/disputed credits must be visible with status; do not treat them as admitted without the relevant authority's applicable process.

| Net assessment balance | Status | Principal due | Credit position |
|---|---|---:|---:|
| > ₦0 | `DEBIT_BALANCE` | Positive balance | ₦0 |
| = ₦0 | `NIL_BALANCE` | ₦0 | ₦0 |
| < ₦0 | `NEGATIVE_CREDIT` | ₦0 | Absolute value of negative balance |

Preserve the signed `NetAssessmentBalance` without clamping it to zero, in accordance with NTAA §34(2). A debit collection bill must not demand a negative amount. Display credit position separately and direct it to the refund/set-off process. Under NTAA §55, qualifying overpayment is subject to audit/authority decision; the approved refund is ordinarily due within 90 days of that decision with an option of set-off, and the written claim is subject to the statutory six-year limit. Do not automatically refund or consume the credit in calculating unrelated liabilities.

### Step 8 — Assess filing penalties independently (NTAA §101)

Use the effective filing due date (incorporating only lawful extensions) and actual submission date, or an approved calculation-as-of date if not submitted. A saved draft is not a filed return.

For an ordinary annual return for 2026 income: due date 31 March 2027.

```
LateFilingPenalty = 0                                   if filing default has not occurred
LateFilingPenalty = ₦100,000 + (m - 1) × ₦50,000         if m ≥ 1
```

`m` is the number of chargeable months of continuing filing default determined under the competent authority's approved methodology.

**Proposed month-count convention for a 31 March deadline, subject to policy confirmation:** any default in April counts as the first month; continuing default in May counts as the second, June as the third, etc. This operational treatment of partial months should be approved; §101 specifies the first and subsequent months of continuing failure rather than expressly prescribing a general calendar-month rounding algorithm for all due dates.

| Filing date (ordinary 31 Mar 2027 deadline) | Illustrative m | Filing penalty |
|---|---:|---:|
| 31 Mar 2027 | 0 | ₦0 |
| 1 Apr 2027 | 1 | ₦100,000 |
| 30 Apr 2027 | 1 | ₦100,000 |
| 1 May 2027 | 2 | ₦150,000 |
| 15 Jun 2027 | 3 | ₦200,000 |

Late filing may attract a filing penalty even where income tax due is nil or the return shows a credit position, subject to statutory applicability, lawful extensions/remission, and any competent-authority instruction. Do not automatically charge it on a return not required to be filed.

Knowingly incomplete/inaccurate returns and false-declaration enforcement under §§101 and 124 require separately authorised determination; they must not be inferred merely from an input validation error or a corrected return.

### Step 9 — Assess payment penalties and interest separately (NTAA §§49, 65–67)

Late filing and late payment are independent events. A return can be filed on time while tax is paid late, or filed late while the tax has already been paid.

Use the payment obligation's effective due date, the actual admitted credits/payments by effective date, assessment/payment history, relevant demand/notice procedures, and approved extensions. Do not infer payment default from the filing date.

#### 9.1 Late-payment principal and statutory addition

```
UnpaidPrincipalAtDefault = max(0, AssessedTaxDue - EligiblePaymentsAndOffsetsEffectiveByPaymentDeadline)
GrossStatutoryPaymentPenalty = 10% × UnpaidPrincipalAtDefault
```

This is a simple single-default expression for an outstanding principal instalment, based on §65(1)(a), subject to §67 and other applicable collection provisions. For staged/partial payments or revised assessments, use the tax obligation ledger and authorised penalty assessment rules. Do not apply another 10% each month, apply the penalty to amounts that were paid on time, or apply it to filing penalties/interest themselves. Later payment of overdue principal should stop subsequent interest on that paid principal, not silently erase an already validly imposed payment penalty.

If a tax obligation has no unpaid principal after the effective payment deadline, or payment default has not yet arisen, its late-payment penalty is zero. Other default regimes (e.g. failure by withholding agents to remit source tax under NTAA §107) are separate and must not be substituted into this individual assessment calculation.

#### 9.2 Statutory interest

For naira remittances, §65(1)(b) requires interest from the date tax becomes payable until payment, based on the applicable prevailing CBN monetary policy rate plus the spread to be determined by the Minister. For any valid foreign-currency remittance, §65(1)(c) requires the relevant SOFR or successor benchmark plus the prescribed spread.

The applicable rates/Ministerial spread, effective dates, interest methodology (including day-count, treatment of rate changes and any compounding convention), and assessment/payment event handling must be supplied by a versioned, approved policy configuration and verified against the operative legal text and applicable instructions.

```
GrossStatutoryInterest = InterestPolicy.calculate(
    principalBalanceTimeline,
    effectivePaymentDueDate,
    calculationAsOfOrSettlementDate,
    currency,
    effectiveDatedRateSchedule,
    approvedSpreadAndInterestConvention
)
```

The balance timeline must recognise partial payment dates, applicable offsets, amended assessments and rate changes without double charging. Do not invent a fixed interest rate, spread, default compounding basis or calculation-as-of date.

**Policy confirmation required before release:** obtain authoritative rate/spread schedules and the competent authority's interest computation methodology. Where configuration is missing and interest may be due, report `INTEREST_PENDING_POLICY` with the known principal and penalties; do not set interest to ₦0 or present the subtotal as a complete final demand.

#### 9.3 Remission and review

An authorised remission under NTAA §66 must reference the approving authority, approved amount/scope, date, supporting decision and original charge.

```
NetFilingPenalty = max(0, GrossFilingPenalty - ApprovedFilingPenaltyRemission)
NetPaymentPenalty = max(0, GrossPaymentPenalty - ApprovedPaymentPenaltyRemission)
NetInterest = max(0, GrossStatutoryInterest - ApprovedInterestRemission)
```

Do not allow the taxpayer to self-approve a waiver or reduce the tax principal using an interest/penalty remission. Record reversals and amendments as ledger events, not silent edits.

#### 9.4 Relationship between filing and payment

| Filing status | Payment status | Filing penalty | Payment penalty / interest |
|---|---|---|---|
| On time | Paid on time | No | No |
| On time | Overdue/unpaid | No | Yes, if legally applicable |
| Late | Paid on time | Yes, if applicable | No |
| Late | Overdue/unpaid | Yes, if applicable | Yes, if applicable |
| Late | Nil tax / verified credit | Yes, if applicable | No unpaid PIT principal |

### Step 10 — Return assessment and current amount collectible

Keep the core tax computation distinct from collection and enforcement accounting.

```
NetAssessmentBalance = ComputedPIT - TotalAdmittedCredits       # signed
TaxPrincipalDue = max(0, NetAssessmentBalance)
CreditPosition = max(0, -NetAssessmentBalance)

OutstandingTaxPrincipal = max(0, TaxPrincipalDue - SubsequentAdmittedPrincipalSettlements)
OutstandingFilingPenalty = max(0, NetFilingPenalty - SettlementsAllocatedToFilingPenalty)
OutstandingPaymentPenalty = max(0, NetPaymentPenalty - SettlementsAllocatedToPaymentPenalty)
OutstandingInterest = max(0, NetInterest - SettlementsAllocatedToInterest)

TotalCollectible = OutstandingTaxPrincipal
                 + OutstandingFilingPenalty
                 + OutstandingPaymentPenalty
                 + OutstandingInterest
```

A credit position and a penalty receivable may coexist. Keep them separately in the ledger; net them only through a legally authorised and recorded set-off. Never use a pure negative tax balance as an automatic penalty payment. Where interest or another material assessment component is pending, return known collectible subtotal and a clear pending status, not a final demand.

The proposed output includes declared/excluded amounts, each deduction, P&L/gains reconciliation, chargeable income, itemised band computation, tax liability, remittance credits, signed balance, principal due, credit position, penalties, interest, approved remissions, prior settlements, outstanding collectible amount and evidence/policy/audit references.

---

## 4. Worked calculation scenarios

All values below are in NGN and are independently recalculated mathematical examples under the stated assumptions, not executed results from the existing application. Unless stated otherwise, the income period is calendar 2026, return assessment/filing year is 2027, and no additional adjustments, late-payment interest, penalties or credits apply.

### Scenario A — Standard annual self-assessment (RET-2026-001)

**Income and assumptions**

- Salary: ₦5,000,000.
- Foreign income: ₦12,000,000 (assume resident taxpayer, ordinary taxable income, no exemption/double-tax relief).
- Other income: ₦100,000 (originally labelled custom gift; for this baseline assume it is legally taxable remuneration/other income, not a genuine non-taxable gift).
- Verified eligible deductions: life assurance ₦1,000,000; NHIS ₦1,000,000; pension ₦400,000; NHF ₦116,250. Assume the claims meet all statutory conditions including the applicable premium period.
- Verified qualifying rent: ₦1,000,000 attributable to 2026.
- Admitted WHT credit ₦350,000 and PAYE credit ₦250,000, both properly attributable and not duplicative or final-tax WHT.
- Annual return submitted and tax paid or otherwise due within the applicable deadline.

| Computation line | Calculation | Amount |
|---|---|---:|
| Total income | 5,000,000 + 12,000,000 + 100,000 | ₦17,100,000.00 |
| Other eligible deductions | 1,000,000 + 1,000,000 + 400,000 + 116,250 | −₦2,516,250.00 |
| Rent relief | min(20% × 1,000,000, 500,000) | −₦200,000.00 |
| **Chargeable income** | 17,100,000 − 2,516,250 − 200,000 | **₦14,383,750.00** |
| Band 1 | 800,000 × 0% | ₦0.00 |
| Band 2 | 2,200,000 × 15% | ₦330,000.00 |
| Band 3 | 9,000,000 × 18% | ₦1,620,000.00 |
| Band 4 | 2,383,750 × 21% | ₦500,587.50 |
| **Computed PIT** | Sum of bands | **₦2,450,587.50** |
| WHT credits | Verified and admitted | −₦350,000.00 |
| PAYE credits | Verified and admitted | −₦250,000.00 |
| **Net assessment balance** | 2,450,587.50 − 600,000 | **₦1,850,587.50** |
| Filing/payment penalties and interest | None on assumptions | ₦0.00 |
| **Principal to be settled** | Before any subsequent settlement | **₦1,850,587.50** |

Original result: ₦1,692,587.50. Corrected result is ₦158,000 higher under these assumptions.

**Alternative A1:** If the ₦100,000 is established to be a genuine non-taxable receipt, remove it from ordinary taxable income. Total income ₦17,000,000; chargeable income ₦14,283,750; computed PIT ₦2,429,587.50; balance after the same ₦600,000 credits **₦1,829,587.50**.

### Scenario B — High-income taxpayer, CLO, final-tax income, annuity and capped rent

- Salary ₦15,000,000.
- Verified qualifying CLO ₦60,000,000: exempt ₦50,000,000, chargeable CLO gain ₦10,000,000.
- Nigerian dividends ₦2,000,000 and short-term securities interest ₦1,500,000 with qualifying final-tax deduction: ₦3,500,000 excluded from ordinary PIT; associated final WHT is not a regular credit.
- Other securities interest ₦1,200,000 (assume taxable, neither qualifying final-tax corporate bond interest nor exempt government bond income) and rental income ₦800,000.
- Annuity receipt ₦500,000 (assume taxable and no exemption demonstrated).
- Other chargeable gains ₦3,000,000 (net statutory chargeable amount, no duplication of CLO).
- Verified other deductions: pension ₦1,200,000 + NHF ₦375,000 + NHIS ₦225,000 + life assurance ₦200,000 = ₦2,000,000.
- Verified qualifying annual rent ₦3,000,000, capped relief ₦500,000.
- WHT credits ₦900,000 and PAYE credits ₦400,000 are eligible ordinary PIT credits, distinct from final-tax WHT.
- No default penalties or interest.

| Computation line | Calculation | Amount |
|---|---|---:|
| Taxable earned income | Salary only | ₦15,000,000.00 |
| Taxable investment/other income | 1,200,000 + 800,000 + 500,000 | ₦2,500,000.00 |
| Chargeable gains | 10,000,000 CLO excess + 3,000,000 other gains | ₦13,000,000.00 |
| **Total income** | 15,000,000 + 2,500,000 + 13,000,000 | **₦30,500,000.00** |
| Other eligible deductions | Verified amounts | −₦2,000,000.00 |
| Rent relief | min(600,000, 500,000) | −₦500,000.00 |
| **Chargeable income** | 30,500,000 − 2,000,000 − 500,000 | **₦28,000,000.00** |
| Bands 1–4 | First ₦25m | ₦4,680,000.00 |
| Band 5 | 3,000,000 × 23% | ₦690,000.00 |
| **Computed PIT** | 4,680,000 + 690,000 | **₦5,370,000.00** |
| Eligible WHT credit | Excludes final-tax WHT | −₦900,000.00 |
| Eligible PAYE credit | Verified | −₦400,000.00 |
| **Net assessment balance** | 5,370,000 − 1,300,000 | **₦4,070,000.00** |

Original result: ₦3,570,000. Corrected baseline is ₦500,000 higher because rent relief moves before tax and the unsupported annuity exclusion is removed.

**Alternative B1:** If the ₦500,000 annuity is demonstrated to qualify for statutory exemption, ordinary total income becomes ₦30m, chargeable income ₦27.5m, and PIT ₦5,255,000. After ₦1.3m of admitted credits, balance **₦3,955,000**. This alternative isolates correction of rent sequencing under the original exclusion assumption (a ₦385,000 increase).

### Scenario C — Negative core assessment and 3-month late filing

- Filing deadline 31 March 2027; submitted 15 June 2027 (illustrative 3-month filing-default convention).
- Salary ₦3,000,000; verified eligible life assurance ₦250,000; no rent relief.
- Admitted advance tax credits ₦1,500,000 (assume documented PAYE/other eligible overpayment; the unusually high amount requires verification and must not be presumed valid merely because it was entered as WHT).

| Computation line | Amount |
|---|---:|
| Chargeable income | ₦2,750,000.00 |
| Computed PIT (₦1.95m × 15%) | ₦292,500.00 |
| Admitted credits | −₦1,500,000.00 |
| **Signed net assessment balance** | **−₦1,207,500.00** |
| Tax principal due | ₦0.00 |
| Credit position | ₦1,207,500.00 |
| Late-filing penalty | ₦200,000.00 |
| Payment penalty and interest (no unpaid principal on assumptions) | ₦0.00 |
| **Separate penalty collectible** | **₦200,000.00** |

The assessment remains `NEGATIVE_CREDIT`. A credit of ₦1,207,500 is not automatically used to pay the separate penalty. Apply any set-off only after statutory authorisation and ledger posting. A cash refund is also not automatic.

### Scenario D — Positive tax balance, late filing and unpaid tax

- Salary ₦12,000,000; no eligible deductions or credits.
- Filing and payment deadlines 31 March 2027; filed 15 June 2027; entire assessed principal unpaid as of that date; assume payment default chargeable, no extensions or remissions.
- Computed PIT = ₦1,950,000.

| Computation line | Calculation | Amount |
|---|---|---:|
| Net assessment balance/principal due | Tax bands 1–3 | ₦1,950,000.00 |
| Filing penalty (3 months, assumed convention) | 100,000 + 2 × 50,000 | ₦200,000.00 |
| Payment penalty | 10% × 1,950,000 | ₦195,000.00 |
| **Known subtotal before interest** | 1,950,000 + 200,000 + 195,000 | **₦2,345,000.00** |
| Statutory interest | Approved §65 rate/spread and methodology | Pending calculation |
| **Total collectible** | Known subtotal + applicable interest | **₦2,345,000 + interest** |

The original result of ₦2,345,000 is mathematically correct for the principal plus these penalties, but incomplete as a final demand. Interest must not be shown as zero merely because the engine has no rate configuration.

### Scenario E — Minimum-wage employee

- Qualifying employment income: ₦70,000/month × 12 = ₦840,000, no other income.
- No tax credits or penalties.
- Exempt employment income ₦840,000, ordinary taxable income ₦0, chargeable income ₦0.
- **Computed PIT: ₦0. Net assessment balance: ₦0 (`NIL_BALANCE`).**
- Annual return remains required under the applicable prescribed workflow. Support the authority's simplified exempt-employee return where applicable.

### Scenario F — Rent relief alone cannot produce a refund

| Input / calculation | Amount |
|---|---:|
| Ordinary taxable total income (assume non-employment, already net) | ₦750,000 |
| Rent paid | ₦2,500,000 |
| Eligible rent relief | ₦500,000 |
| Chargeable income | ₦250,000 |
| Computed PIT | ₦0 |
| Admitted prior tax credits | ₦0 |
| **Net assessment balance / credit position** | **₦0 / ₦0** |

A negative ₦500,000 assessment from applying this relief after tax would be erroneous.

### Scenario G — On-time filing, unpaid tax

- Computed tax ₦1,950,000; valid return filed 31 March 2027.
- Payment obligation due 31 March 2027; taxpayer has paid no tax by the deadline; calculate as of 15 June 2027.
- Filing penalty: ₦0.
- Payment penalty: ₦195,000 assuming ordinary §65 default chargeable.
- **Known subtotal: ₦2,145,000 plus the applicable statutory interest.**

### Scenario H — Late filing, tax paid on time

- Computed PIT ₦1,950,000; full amount paid by the effective payment deadline of 31 March 2027; return filed 15 June 2027.
- Net principal outstanding: ₦0.
- Filing penalty: ₦200,000 under illustrative approved month-count convention.
- Late-payment penalty: ₦0; unpaid-tax interest: ₦0.
- **Collectible amount: ₦200,000**, absent authorised remission/settlement.

---

## 5. Engineering implementation requirements

### 5.1 Exact money arithmetic and rounding

- Store NGN monetary amounts as integer kobo (arbitrary-precision integer or appropriately bounded database integer/decimal); accept non-negative monetary inputs by default, using separate debit/credit/adjustment types for sign.
- Avoid binary floating-point arithmetic for tax, relief, interest and credits.
- Store percentages as exact ratios/basis points. For example, 20% = 20/100; 15% = 15/100.
- The engineering baseline retains the original half-up-to-kobo convention for monetary rounding (round at the monetary computation boundary, not on intermediate percentages or proration fractions). It is a proposed implementation convention, not an assertion that legislation prescribes that specific cent-level rounding rule. Obtain tax authority sign-off.
- Use the same canonical rounding policy in preview, backend, saved assessment, payment integration, PDF/assessment notices and reports.
- Verify input decimal precision, non-negativity, date ranges, accepted currency and database/integer bounds; reject overflows, NaN, invalid currency or malformed amounts.
- Resolve foreign-currency values using approved conversion methodology and rate evidence; do not mix foreign amounts directly into NGN sums.

Illustrative TypeScript-style pseudocode using integer kobo and an exact ratio; integrate with the project's existing money helpers rather than copying this blindly:

```ts
type Kobo = bigint;
const Z: Kobo = 0n;
const NGN = (naira: bigint): Kobo => naira * 100n;
const max = (a: Kobo, b: Kobo): Kobo => a > b ? a : b;
const min = (a: Kobo, b: Kobo): Kobo => a < b ? a : b;

// For non-negative values only. Approved engineering rounding convention.
function ratioHalfUp(value: Kobo, numerator: bigint, denominator: bigint): Kobo {
  if (value < 0n || numerator < 0n || denominator <= 0n) {
    throw new Error("Invalid monetary ratio");
  }
  return (2n * value * numerator + denominator) / (2n * denominator);
}

const BANDS = [
  { width: NGN(800_000n), rate: 0n },
  { width: NGN(2_200_000n), rate: 15n },
  { width: NGN(9_000_000n), rate: 18n },
  { width: NGN(13_000_000n), rate: 21n },
  { width: NGN(25_000_000n), rate: 23n },
  { width: null, rate: 25n }
] as const;

function progressivePIT(chargeableKobo: Kobo) {
  let remaining = max(Z, chargeableKobo);
  const rows = BANDS.map(band => {
    const amount = band.width === null ? remaining : min(remaining, band.width);
    const tax = ratioHalfUp(amount, band.rate, 100n);
    remaining -= amount;
    return { amount, rate: band.rate, tax };
  });
  return {
    rows,
    computedPIT: rows.reduce((sum, row) => sum + row.tax, Z)
  };
}

function computeAssessment(input: {
  totalIncome: Kobo;              // lawfully classified and adjusted upstream
  otherEligibleDeductions: Kobo;   // admitted statutory deductions
  admittedAnnualRent: Kobo;        // already allocated and validated
  admittedCredits: Kobo;           // eligible credits, already deduplicated
}) {
  if (input.otherEligibleDeductions < Z || input.admittedAnnualRent < Z ||
      input.admittedCredits < Z) throw new Error("Invalid admitted amount");

  const rentRelief = min(ratioHalfUp(input.admittedAnnualRent, 20n, 100n), NGN(500_000n));
  const chargeableIncome = max(Z,
    input.totalIncome - input.otherEligibleDeductions - rentRelief
  );
  const { rows, computedPIT } = progressivePIT(chargeableIncome);
  const netAssessmentBalance = computedPIT - input.admittedCredits;

  return {
    rentRelief,
    chargeableIncome,
    rows,
    computedPIT,
    admittedCredits: input.admittedCredits,
    netAssessmentBalance,       // preserve sign
    taxPrincipalDue: max(Z, netAssessmentBalance),
    creditPosition: max(Z, -netAssessmentBalance),
    status: netAssessmentBalance > Z ? "DEBIT_BALANCE" :
            netAssessmentBalance < Z ? "NEGATIVE_CREDIT" : "NIL_BALANCE"
  };
}
```

The illustrative pure calculation function assumes Step 1–5 validation/classification is already complete. It is not a substitute for the business, capital gains, exemption, credit, evidence or enforcement sub-engines. Serialise big integers safely (e.g. decimal strings over JSON), and do not use unsigned storage for signed balances. Filing penalties and payment/interest debt accounting must be evaluated separately using the dated ledger.

### 5.2 Data and audit requirements

For every calculation or assessment revision, retain:

- Original income and deduction claims, admitted values, rejected/pending values and reasons, source references and evidence.
- Chargeable source breakdown, exempt/final-tax reconciliation, asset gain/loss and adjustment details.
- Policy/rate configuration version and source citations; calculation timestamp, regime and income/basis period.
- Band widths, rates, amount taxed and tax by band, total tax, applied credits and signed assessment balance.
- Filing/payment effective due dates, extension/waiver approvals, calculation-as-of dates, default periods, payment allocations and interest rate timeline.
- Assessment number/version, actor, change reason, approval and transaction references.

Submitted assessments must be versioned; amended returns or policy corrections require a new auditable assessment/reconciliation under the legally applicable rules. Never retroactively change historic assessments or silently overwrite existing tax balances.

### 5.3 Frontend / API / reporting parity

- The server is the authoritative computation source; the frontend displays the returned breakdown, including pending items.
- Present exempt / final-tax income separately from taxable income and retain declared amounts.
- Show rent relief as an income deduction adjacent to other eligible deductions and before chargeable income.
- Show tax payable before credits, individual WHT/PAYE/other credit lines, signed assessment balance, principal collectible and credit position.
- Display filing penalty, payment penalty, interest, authorised remission and settlement as distinct lines.
- Where interest is pending policy configuration, clearly show a subtotal rather than a final payable amount.
- Generate a collection bill for non-negative amounts actually collectible; preserve credit/refund claims as their own status.
- Keep all amounts consistent across dashboard, preview, return, assessment notice, ledger, billing, exports and audit reports.
- Deduplication, concurrency controls, authorisation, evidence validation and idempotent processing are required for credits and payments.

---

## 6. QA / acceptance criteria

The following are designed as executable test vectors or policy-validation checks. All offsets and deductions must be assumed admitted only where explicitly stated. Band expected values use the proposed half-up kobo convention.

### 6.1 Band boundaries

| Chargeable income | Expected PIT |
|---:|---:|
| ₦0.00 | ₦0.00 |
| ₦799,999.99 | ₦0.00 |
| ₦800,000.00 | ₦0.00 |
| ₦800,000.01 | ₦0.00 (fraction of a kobo rounds to zero) |
| ₦800,001.00 | ₦0.15 |
| ₦3,000,000.00 | ₦330,000.00 |
| ₦3,000,001.00 | ₦330,000.18 |
| ₦12,000,000.00 | ₦1,950,000.00 |
| ₦12,000,001.00 | ₦1,950,000.21 |
| ₦25,000,000.00 | ₦4,680,000.00 |
| ₦25,000,001.00 | ₦4,680,000.23 |
| ₦50,000,000.00 | ₦10,430,000.00 |
| ₦50,000,001.00 | ₦10,430,000.25 |
| ₦60,000,000.00 | ₦12,930,000.00 |

### 6.2 Functional and edge-case tests

| Test ID | Test | Expected outcome |
|---|---|---|
| PIT-001 | Recalculate Scenario A | Chargeable ₦14,383,750; PIT ₦2,450,587.50; balance ₦1,850,587.50 |
| PIT-002 | Recalculate Scenario B, with taxable annuity | Chargeable ₦28m; PIT ₦5,370,000; balance ₦4,070,000 |
| PIT-003 | Scenario B with legally exempt annuity | Chargeable ₦27.5m; balance ₦3,955,000 |
| PIT-004 | Rent ₦2.5m or above | Maximum relief ₦500,000 deducted before bands |
| PIT-005 | Rent ₦2m spanning equal periods in 2026 and 2027 | 2026 annual allocation ₦1m; relief ₦200,000 |
| PIT-006 | Two tenants share ₦2m equally for a full year | Each verified share ₦1m; each independently eligible for ₦200,000 relief |
| PIT-007 | Duplicate receipt or overlapping rental allocation | Deduplicate or route for resolution; calculate cap once |
| PIT-008 | Approved rent claim edited materially | Invalidate/re-evaluate affected approval; no silent duplicate relief |
| PIT-009 | Pending/insufficient evidence on claim | Show provisional/pending status; apply authority-approved review process |
| PIT-010 | Chargeable income below zero after reliefs | PIT is zero; no refund/credit from deductions alone |
| PIT-011 | Qualifying pension of ₦3m only | Ordinary taxable income and PIT ₦0 |
| PIT-012 | Qualifying CLO ₦50m / ₦60m | Chargeable gain ₦0 / ₦10m respectively; no duplicate earned-income inclusion |
| PIT-013 | Final-tax Nigerian dividend or qualifying corporate bond interest | Excluded from ordinary PIT; associated final WHT not available as ordinary credit |
| PIT-014 | Qualifying federal/state government bond income | Exempt; not included in ordinary PIT |
| PIT-015 | Non-exempt annuity | Include ordinarily taxable amount |
| PIT-016 | Qualifying full-year minimum-wage employment only | Exempt ₦840,000; PIT ₦0; filing required |
| PIT-017 | Qualifying minimum-wage employment plus ₦1m of otherwise taxable net business income, with no deductions | Exempt qualifying salary; subject to approved mixed-income treatment, chargeable ₦1m and ordinary PIT ₦30,000 |
| PIT-018 | Valid credits greater than tax | Signed credit balance preserved; principal due ₦0; refund/set-off requires approval |
| PIT-019 | Credit linked to final-tax income or already used | Reject regular credit or route for reconciliation |
| PIT-020 | Valid source deduction receipt, agent yet to remit | Apply qualifying beneficiary credit under applicable regulations/LIRS process; track agent remittance default separately |
| PIT-021 | Credit or payment submitted twice | Idempotent handling; one admitted credit/settlement |
| PIT-022 | Filed on deadline; paid late | No late-filing penalty; evaluate non-payment and interest independently |
| PIT-023 | Filed 15 Jun 2027; paid on time | Illustrative filing penalty ₦200,000; no unpaid-tax penalty |
| PIT-024 | Filed and unpaid 15 Jun 2027, owing ₦1.95m | Filing ₦200,000; payment ₦195,000; subtotal ₦2,345,000 + statutory interest |
| PIT-025 | Late return with validated overpayment | Separate credit and filing penalty; no unpaid-principal penalty |
| PIT-026 | Missing interest configuration for overdue principal | `INTEREST_PENDING_POLICY`; no false final demand |
| PIT-027 | Partial payment by deadline | Assess applicable payment-default penalty only against unpaid principal, subject to approved rules |
| PIT-028 | Partial payment after due date | Interest timeline uses remaining principal from settlement date; no duplicated penalty |
| PIT-029 | Authorised filing extension only | Update filing deadline; do not assume independent payment extension |
| PIT-030 | Authorised partial/full remission | Retain original charge, authorised remission and net charge; no principal write-off |
| PIT-031 | 2025 income, return filed in 2026 | Resolve transition rules; never select new rates from filing year alone |
| PIT-032 | CRA field set to nonzero under new regime | Reject/ignore under documented statutory rule; CRA applied = ₦0 |
| PIT-033 | Digital asset loss offered against unrelated salary | Restrict loss offset as required by statute; no unauthorised salary deduction |
| PIT-034 | Business expense already deducted in assessable profit | Do not deduct again from total income |
| PIT-035 | Negative signed assessment with separately due penalty | Credit preserved; non-negative penalty collectible; authorised set-off only |
| PIT-036 | Preview, API, bill and report for same version | Exact matching inputs, tax bands, deductions, balances, statuses and kobo amounts |

### 6.3 Production acceptance gates

- Tax policy owner approves every statutory classification and any unresolved operational implementation convention.
- Engineering implements the calculation pipeline and evidence/control workflows, with server-side validation and versioned rules.
- All listed arithmetic and functional tests pass against the application (not just a standalone calculator).
- Independent regression covers pre-2026 assessments, transition cases, PAYE, self-assessment, credit/debit/nil balances, amendments and payment settlement.
- Interest configuration and its legal basis are approved for all supported currencies and periods; pending items must not be presented as final demands.
- The existing engine's defective rent-relief results are analysed for affected records; any historical corrections are subject to approved reassessment/change-control procedures.
- Tax, QA and product stakeholders sign off before production release.

---

## 7. References and items requiring confirmation

Primary references (reviewed 1 January 2027; use the National Assembly text and competent authority guidance, rather than unverified copies):

1. [Nigeria Tax Act, 2025 — National Assembly](https://www.nass.gov.ng/documents/download/11249): §§4, 12–13, 20–32, 33–55 (including §50), 58, 163 and Fourth Schedule.
2. [Nigeria Tax Administration Act, 2025 — National Assembly](https://www.nass.gov.ng/documents/download/11250): §§3–8, 13–15, 33–35, 49, 51, 55, 65–67, 101, 107, 124 and First Schedule.
3. [Joint Revenue Board — Personal Income Tax Guidelines 2026, release and publication](https://www.jrb.gov.ng/media-centre/jrb-releases-personal-income-tax-guidelines-2026); [JRB PIT Guidelines PDF](https://cms-api.jrb.gov.ng/api/publication-assets/file/2026-pit-guidelines-TJG3n9-T%20%281%29.pdf): §§8–9, 10–15; Appendix 1 computation format and exempt-employee return.
4. [Lagos State Internal Revenue Service — FAQs](https://lirs.gov.ng/faq): rent relief, statutory deductions, tax bands, declaration, WHT credits and receipt treatment, statutory retirement exemptions, filing and penalties.
5. [LIRS — Individual Annual Returns, 2026 press release](https://www.lirs.gov.ng/assets/docs/Ind_tax_returns_2026.pdf): distinguishes the 2026 return assessment year from income earned during 2025 and the deadline of 31 March 2026.

**Require explicit policy-owner confirmation for:** source-specific transitional treatment and period mapping; minimum-wage qualification in complex/mixed or partial-year employment; exact rental allocation and approved evidence rules in non-standard tenancy arrangements; treatment of special investment/gains cases and treaty credits; the late-filing month-count convention; payment-default/assessment ledger and settlement allocation methodology; effective interest benchmark/spread schedules and detailed calculation method; rounding convention and any approved relief/waiver procedures. These are not grounds for reintroducing post-tax rent relief or unconditional exemption/credit rules.

This document supersedes the calculation sequence in the original policy Markdown for implementation planning. It does not certify the existing code, replace the Acts, authorise a tax assessment, or constitute tax authority approval. The named code files were not available for execution or review. All worked examples and test vectors are calculation expectations conditioned on the facts and qualifications stated above.

