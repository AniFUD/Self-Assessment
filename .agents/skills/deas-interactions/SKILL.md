---
name: deas-interactions
description: "Turn design states and prototype intent into accessible application behavior Use when interactive controls, forms, transitions or prototype links are present. Do not use when pure static presentation with no interaction; document not applicable."
---

# deas-interactions

Turn design states and prototype intent into accessible application behavior

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-route-plan; deas-components; deas-node-context.

## Trigger
Use when interactive controls, forms, transitions or prototype links are present. Do not use when pure static presentation with no interaction; document not applicable.

## Inputs
Prototype evidence, state matrix, FRD/API contracts, components, motion design.

## Outputs
`interaction-contracts.json`, updated `state-matrix.json`, client islands and tests.

## Procedure
1. Extract observed prototype destinations, triggers and transitions from supported context/raw inspection; get_motion_context for supported keyframe motion. Mark Smart Animate parameters or links unknown if not exposed.
2. Enumerate applicable default, hover, focus-visible, active/pressed, disabled, loading, empty, error and success states; include validation, retry, cancellation and permission as relevant. Use N/A with reason for non-applicable states.
3. Use native CSS for simple motion/states; use existing Motion library only for complex transitions; honor prefers-reduced-motion. Infer reversible visual states from approved design system; ask for ambiguous business rules.
4. Keep local state local; URL state for shareable filters when appropriate; data fetching in existing server/data layer. Type contracts from verified schema; visual content informs view models, not authoritative API.
5. Implement minimal client components, keyboard/focus behavior, accessible announcements, loading guards and test actions. With missing endpoints use explicit deterministic fixtures, not fake production success.

## Tools
Figma MCP get_design_context, get_motion_context; optional raw reactions; Next.js/React APIs; CSS, existing Motion; Playwright and RTL.

## Guardrails and failure modes
- Never invent backend contracts, role access, financial/destructive action semantics.
- No pointer-only or hover-only interaction.
- Do not turn an entire page into a client component for one control.

## Done criteria
- [ ] All applicable states implemented or blocked
- [ ] Prototype intent mapped and tested
- [ ] Reduced-motion and keyboard flows verified

## Example
Assign dialog traps focus, restores trigger focus, shows pending/error and calls supplied adapter; no endpoint invented.
