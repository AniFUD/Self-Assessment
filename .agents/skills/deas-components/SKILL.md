---
name: deas-components
description: "Build a reuse-first component graph and implement missing reusable primitives Use when a screen contains repeated or reusable UI elements. Do not use when the requested change is only a data adapter with no UI changes."
---

# deas-components

Build a reuse-first component graph and implement missing reusable primitives

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-repo-audit; deas-tokens; deas-normalize-layout.

## Trigger
Use when a screen contains repeated or reusable UI elements. Do not use when the requested change is only a data adapter with no UI changes.

## Inputs
Component index, Code Connect, inventory/variants, token map, layout intent.

## Outputs
`component-registry.json`, `component-plan.json`, `component-contracts/<id>.json`, component source/tests/stories as applicable.

## Procedure
1. Match by Code Connect, actual repository exports, semantic role, behavior and variant contract; confirm compatibility. Consider existing composition, optional props or wrapper before a new component.
2. Classify atoms, molecules, organisms, templates and page compositions in graph; separate feature-local from cross-feature code. Track consumers by node and route.
3. Build dependency DAG; prioritize shared prerequisites then high consumer count/risk. Define typed props and slots, variant axes, supported states, accessibility and SSR/client boundaries.
4. Implement missing primitives only within assigned ownership; use variants via existing pattern or CVA if already installed. Do not install a library or redesign shared APIs without approval.
5. Test keyboard and variants; register canonical export, source node(s), consumer nodes and test evidence. Run reverse-consumer regression for shared changes.

## Tools
Figma get_code_connect_map, get_design_context; optional search_design_system; repository AST/search; TypeScript, Vitest/RTL, Playwright.

## Guardrails and failure modes
- Same visual appearance does not imply same semantics; button vs link differ.
- Do not introduce duplicate primitives or massive boolean prop matrices.
- Use semantic HTML and server-safe components; client islands only where required.

## Done criteria
- [ ] Reuse decision recorded for each component
- [ ] No unresolved duplicate canonical IDs or ownership overlap
- [ ] Props, variants, states and tests present

## Example
Reuse Button for ticket action; compose StatusBadge from Badge using semantic status variants; TicketTable stays feature-local until shared.
