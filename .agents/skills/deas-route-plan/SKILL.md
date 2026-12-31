---
name: deas-route-plan
description: "Map design screens to App Router routes, layouts and states Use when screens or prototype navigation imply app routes or shared shells. Do not use when isolated component has no route impact; only choose integration fixture."
---

# deas-route-plan

Map design screens to App Router routes, layouts and states

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B scoped. **Dependencies:** deas-inventory in A; deas-normalize-layout; deas-repo-audit.

## Trigger
Use when screens or prototype navigation imply app routes or shared shells. Do not use when isolated component has no route impact; only choose integration fixture.

## Inputs
Inventory, prototype evidence, FRD, current route tree, role/permission matrix.

## Outputs
`routes.json`, `state-matrix.json`, `route-plan.md`, proposed app file changes.

## Procedure
1. Classify routable pages vs overlays, tabs, steps, variants, error/loading/empty states and templates. Map design IDs to pathname and params; reuse existing route groups and layouts.
2. Identify shared shell, navigation, auth boundaries and role capabilities; route groups are organization, not authorization. Preserve actual authorization at trusted boundaries.
3. Use layout.tsx for shared chrome; page.tsx for screens; loading.tsx and error.tsx only at appropriate segment boundaries; not-found.tsx where needed. error.tsx is a client boundary; inline data errors remain inline.
4. Map navigation to Link, server redirects, search params or local state by intent. Never infer permission or destructive action semantics from visual layout.
5. Define viewport, state and data fixture for every route; obtain approval for new routes, role mappings, or changed navigation if high impact.

## Tools
Figma MCP node context and prototype evidence; optional raw Figma node inspection; repo app tree, Next.js docs, FRD.

## Guardrails and failure modes
- Do not add backend, fake authentication, or duplicate route shells.
- Do not generate a route for every top-level frame or a modal.
- Missing FRD/API behavior remains blocked or explicit fixture.

## Done criteria
- [ ] Each in-scope screen maps to route/state or exclusion
- [ ] Shared layouts and state ownership recorded
- [ ] Permission and URL behavior resolved or blocked

## Example
Ticket detail → /tickets/[ticketId]; Assign modal → local dialog state; filtered queue → URL query when existing conventions permit.
