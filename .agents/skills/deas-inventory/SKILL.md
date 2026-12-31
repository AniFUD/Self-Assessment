---
name: deas-inventory
description: "Enumerate Figma scope and identify duplicate and near-duplicate designs Use when converting a full file, page, or many frames. Do not use when only a single isolated node is requested and ancestry is sufficient."
---

# deas-inventory

Enumerate Figma scope and identify duplicate and near-duplicate designs

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A; B scoped optional. **Dependencies:** deas-repo-audit.

## Trigger
Use when converting a full file, page, or many frames. Do not use when only a single isolated node is requested and ancestry is sufficient.

## Inputs
Figma file key, root/page/node IDs, scope exclusions, repo profile.

## Outputs
`inventory.jsonl` (one row per node); `duplicates.json`; `coverage.json` with page and node totals, truncation status and missing branches.

## Procedure
1. Call get_metadata on the broadest supported scope; enumerate pages/root frames and recurse smaller subtrees if capped. If root enumeration unsupported, use read-only raw inspection or REST GET /v1/files/{key} with approved access. Compare child counts and coverage.
2. Classify all nodes including hidden/archive and nested frames: screen, section, component, component set, variant, asset, decoration or unknown; retain ancestry, bounds, component identity and visibility. Do not treat every frame as route.
3. Build exact structural signatures ignoring IDs, coordinates of root and content overrides only when safe; group by main component/set and property combinations. For near-duplicates compare normalized tree/geometry/token roles and semantics; record evidence and confidence.
4. Keep distinct variants, permission states and business flows separate even if visually identical. Propose canonical nodes and exclusions; require review for ambiguous merges.
5. Record per-page coverage; if any inaccessible or truncated scope cannot be recovered, mark partial and do not claim inventory completeness.

## Tools
Figma MCP get_metadata, get_design_context for samples, get_code_connect_map; optional REST file/nodes/component sets; local JSON/hash tools.

## Guardrails and failure modes
- No bulk get_design_context on enormous roots.
- Respect rate limits; use bounded retries and cached per-revision responses.
- Do not delete or consolidate Figma nodes.

## Done criteria
- [ ] Every reachable page/node inventoried or explicitly excluded/blocked
- [ ] Exact and near duplicates distinguished
- [ ] Canonical candidates and counts recorded

## Example
Tickets/Queue and Tickets/Queue Copy become candidates; Supervisor Queue remains distinct because actions differ.
