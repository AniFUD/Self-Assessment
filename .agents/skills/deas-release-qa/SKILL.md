---
name: deas-release-qa
description: "Gate release on accessibility, responsiveness, behavior, strict typing and performance Use when a chunk or release candidate is ready for verification. Do not use when planning-only work with no code changes."
---

# deas-release-qa

Gate release on accessibility, responsiveness, behavior, strict typing and performance

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-implement; deas-visual-qa.

## Trigger
Use when a chunk or release candidate is ready for verification. Do not use when planning-only work with no code changes.

## Inputs
Production build, route/state matrix, test suite, baseline-checks, QA rubric.

## Outputs
`qa/release-report.json`, test reports, accessibility/manual checklist, perf evidence and blockers.

## Procedure
1. Run package-manager scripts for explicit lint, tsc --noEmit or project typecheck, unit tests, production next build and E2E; record exact commands, exit codes, environment and baseline comparisons.
2. Exercise every changed interactive state and critical user journey with deterministic fixtures and authorized integration where available. Test loading, error, retry, empty, permissions and focus restoration as applicable.
3. Run axe on relevant routes and states, then manual keyboard, focus, zoom/reflow, screen-reader, contrast, target size and reduced-motion checks. Mark manual unperformed as pending; automated pass is not WCAG certification.
4. Test reference widths plus 320, 375, 768, 1024, 1440 and actual breakpoints ±1; verify no unintended clipping/overflow and usable controls with long content. Check browser matrix and touch where applicable.
5. Measure production lab metrics over 3 runs on pinned device/network; compare medians and bundle budgets. Record CWV field targets separately; actual INP/p75 needs real-user data. Do not report TBT as INP.
6. Combine visual and functional gates. Block release for new failures, unresolved critical defects or required human approvals; report pre-existing failures separately without pretending release is green.

## Tools
ESLint, tsc, Next build, Vitest/RTL, Playwright, @axe-core/playwright, Lighthouse CI or existing tooling, bundle analyzer, RUM when available.

## Guardrails and failure modes
- No suppressions or widened thresholds without approval.
- No production deployment or real-user data capture without authorization.
- No claims of full accessibility or performance without evidence.

## Done criteria
- [ ] All required automated checks run with results
- [ ] Manual checks completed or explicitly pending
- [ ] Production build and release gates pass or blocked

## Example
Report zero axe violations on tested states, keyboard dialog pass, mobile overflow fixed; field INP unavailable before release.
