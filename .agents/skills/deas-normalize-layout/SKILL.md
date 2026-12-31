---
name: deas-normalize-layout
description: "Translate messy Figma structures into semantic, responsive layout intent Use when absolute groups, detached instances, unnamed layers or ambiguous structure appear. Do not use when the observed layout is already clear; still record a minimal mapping."
---

# deas-normalize-layout

Translate messy Figma structures into semantic, responsive layout intent

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-node-context.

## Trigger
Use when absolute groups, detached instances, unnamed layers or ambiguous structure appear. Do not use when the observed layout is already clear; still record a minimal mapping.

## Inputs
Node evidence, nearby frames, component index, functional requirements.

## Outputs
`nodes/<id>/layout-intent.json` with source IDs, inferred roles, confidence, responsive rules and exceptions.

## Procedure
1. Use observed alignment, repeated gaps, overlaps, nesting and semantic text to reconstruct containers; infer flex rows/columns or grid without mutating Figma.
2. Use auto-layout direction, hug/fill/fixed sizing, constraints and wrap where available; map to flex/grid, min/max widths and intrinsic sizing. Preserve coordinate transforms only where meaningful.
3. Identify unnamed layers by role; map detached instances to existing component candidates using structure, visuals and behavior; record medium/low confidence as candidates, not facts.
4. Keep absolute positioning for intentional overlays, badges, charts or decorative art; reject page-level coordinate replication. Establish reading and keyboard order independently of visual stacking.
5. If desktop-only, derive content-driven breakpoints and document mobile/tablet strategies; ask for critical navigation, action priority or workflow changes. Log reversible choices with evidence.

## Tools
Figma MCP node evidence, optional child/sibling extraction; browser DOM/geometry; repository search.

## Guardrails and failure modes
- No guessing exact values from screenshot.
- Do not reorder task-critical content or hide actions on mobile without approval.
- Do not introduce overflow-hidden to conceal layout defects.

## Done criteria
- [ ] Every major container has a layout rule
- [ ] Absolute positioning exceptions documented
- [ ] Mobile and tablet behavior specified or blocked

## Example
A group of four evenly spaced metric cards becomes grid 1→2→4 columns; overlapping count badge remains absolute.
