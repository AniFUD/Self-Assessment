---
name: deas-diff
description: "Detect design changes and update only impacted code Use when a new Figma revision or design change arrives after implementation. Do not use when initial conversion without a prior baseline."
---

# deas-diff

Detect design changes and update only impacted code

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-repo-audit; previous manifest.

## Trigger
Use when a new Figma revision or design change arrives after implementation. Do not use when initial conversion without a prior baseline.

## Inputs
Previous manifest, source snapshot/hash, new Figma URL/revision, repo profile, git diff.

## Outputs
`design-diff.json`, `impact-plan.json`, updated manifest entries and QA evidence.

## Procedure
1. Read previous normalized properties, node IDs, tokens, component graph, routes and last verified commit. Fetch changed scope via MCP; use file metadata/version info where available. If no reliable change list, rescan scoped inventory.
2. Compare canonical serialized properties and asset hashes: add/remove/move, layout, text, style, token, component, interaction or export changes. Ignore volatile URLs, timestamps and ordering only when non-semantic.
3. Match stable IDs first; recreated IDs require similarity plus human confirmation for ambiguous matches. Distinguish Figma deletion from intentional product removal.
4. Compute reverse dependency closure for changed tokens/components/layouts and affected states/routes. Detect code edits since previous baseline; three-way compare previous design, new design and current implementation.
5. Propose minimal patch and ownership; surface conflicts before shared API, route, role, token or data changes. Rerun only affected upstream skills and regression scope, then release QA.
6. Archive old evidence, store new baseline/hash only after validation; maintain history and rollback path.

## Tools
Figma MCP metadata/design context/variables/screenshots; optional authorized REST versions/nodes; git diff, hashes, dependency registry, test runners.

## Guardrails and failure modes
- Never regenerate entire app or delete code just because a node disappeared.
- Do not overwrite local human edits; resolve conflict explicitly.
- Design version pinning not assumed for MCP; recheck snapshot coherence.

## Done criteria
- [ ] Changed nodes and impacted consumers accounted for
- [ ] Unchanged code preserved
- [ ] New baseline verified with history

## Example
A shared badge color changes: patch semantic token only if approved, retest all status badge consumers; do not regenerate ticket routes.
