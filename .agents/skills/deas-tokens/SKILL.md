---
name: deas-tokens
description: "Map and normalize design tokens without duplicating the existing theme Use when new designs contain colors, type, spacing, radii, shadows or breakpoints. Do not use when no visual values change and existing mappings already verified."
---

# deas-tokens

Map and normalize design tokens without duplicating the existing theme

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-repo-audit; deas-node-context; deas-inventory in A.

## Trigger
Use when new designs contain colors, type, spacing, radii, shadows or breakpoints. Do not use when no visual values change and existing mappings already verified.

## Inputs
Observed variable/style IDs, values/modes, existing CSS theme, layout intent and inventory samples.

## Outputs
`token-map.json`, `token-exceptions.jsonl`, `token-proposal.md`; approved changes to canonical theme CSS.

## Procedure
1. Inventory primitive values and semantic roles; include typography family/weight/size/line-height/tracking, spacing, radii, shadows, breakpoints, z-index and motion when relevant. In A inspect all unique value-bearing subtrees or mark sample coverage partial.
2. Resolve existing token and semantic aliases first; compare exact values in matching units and themes. Preserve variable identity and light/dark mappings; convert px to rem using declared root only when appropriate.
3. Cluster candidate one-offs by role and value. Do not merge same hex used for unrelated roles or normalize near colors by appearance alone. Report frequency, affected nodes, value delta and proposed action.
4. For B prefer exact token; if only approximate token exists and causes mismatch, log scoped arbitrary value or propose new semantic token. For A avoid arbitrary values unless reviewed exception; do not change global token to fix one screen.
5. Apply approved changes to single source; run affected component visual checks and contrast checks; update reverse token consumers.

## Tools
Figma MCP get_variable_defs, get_design_context; remote search_design_system when supported; optional variables REST with permissions; CSS parser, rg, browser computed styles.

## Guardrails and failure modes
- Do not create a second theme or silently change existing token semantics.
- Do not round typography or spacing in B without documented approval/exception.
- CSS arbitrary values allowed only when explicit reason, scope and owner exist; content geometry or dynamic values may be legitimate.

## Done criteria
- [ ] Every implemented visual value mapped or exception logged
- [ ] Theme modes and aliases resolve
- [ ] Global changes impact-reviewed and regression-tested

## Example
Brand/Primary maps to --color-action if exact; a 13px label with no token becomes an approved scoped exception or typography token.
