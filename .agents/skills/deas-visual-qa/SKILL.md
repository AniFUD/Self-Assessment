---
name: deas-visual-qa
description: "Compare rendered output against the actual design and iterate to measurable parity Use when any visual change, including incremental updates. Do not use when no visual surface affected; record rationale."
---

# deas-visual-qa

Compare rendered output against the actual design and iterate to measurable parity

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-implement; deas-node-context.

## Trigger
Use when any visual change, including incremental updates. Do not use when no visual surface affected; record rationale.

## Inputs
Native Figma reference, target route/state, fixture, expected viewport/DPR, approved masks and tolerance.

## Outputs
`qa/<id>/reference.png`, `actual.png`, `diff.png`, `metrics.json`, `visual-report.md`, approved Playwright regression baseline.

## Procedure
1. Run production build locally when feasible; use actual route with deterministic fixture, stable fonts, assets, locale, theme, time and viewport; no animation or transient state unless testing it. Verify target server and build SHA.
2. Capture screenshot using Playwright with deviceScaleFactor 1 and scale css; await document.fonts.ready, images and explicit app-ready condition. For node match use corresponding locator bounding box, not arbitrary crop; compare dimensions before diff.
3. Compare against Figma reference using pixelmatch (threshold 0.1, includeAA false) at same physical dimensions. Report diff pixels/eligible pixels and any excluded area. Inspect raw visual overlay and geometry independently; no scaling to hide layout drift.
4. Use QA rubric: B <=0.5% pixels, A <=1% per reference frame; key geometry and typography bounds checked separately. No critical visual differences; masks only preapproved with reason and area. Compare review UI optionally as secondary diagnostic, not replacement for Figma.
5. Cluster diffs by root cause: font, shell, box model, token, icon, content, CSS cascade. Fix shared causes first with impact checks. Repeat up to three automated repair cycles; if unresolved, document deltas and ask for targeted review rather than relax threshold.
6. Only after Figma parity passes and approval where required, store browser-to-browser baseline for future CI regression. Never update snapshots to conceal failures.

## Tools
Figma MCP get_screenshot, download_assets as supported; Playwright, pixelmatch/pngjs, browser computed styles and bounding boxes.

## Guardrails and failure modes
- Cross-renderer text/AA differences do not excuse wrong font, wrapping or spacing.
- Screenshot-only validation cannot verify behavior.
- Do not mark Figma-matched with only browser snapshots or a review URL.

## Done criteria
- [ ] Native references and diffs retained
- [ ] Pixel and geometry gates both pass or explicit deviation
- [ ] Stable regression baseline approved

## Example
Queue screenshot at 1440×900 shows 2.4% mismatch; fix font weights and card gap, rerun until threshold and geometry pass.
