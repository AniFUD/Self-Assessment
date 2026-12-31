---
name: deas-implement
description: "Compose production frontend from approved contracts and Figma node evidence Use when a scoped implementation chunk is ready. Do not use when upstream dependencies or critical design decisions are blocked."
---

# deas-implement

Compose production frontend from approved contracts and Figma node evidence

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-components; deas-tokens; deas-assets; deas-route-plan; deas-interactions plan.

## Trigger
Use when a scoped implementation chunk is ready. Do not use when upstream dependencies or critical design decisions are blocked.

## Inputs
Task ID, node evidence, contracts, token map, route plan, approved decisions, component registry.

## Outputs
Scoped source changes, tests, fixture mapping, `tasks/<id>/handoff.json`, changed-file list.

## Procedure
1. Claim task and file ownership; reread current component registry and git diff. Reuse shared imports; do not create competing implementation.
2. Build semantic server-first markup with mobile-first flex/grid; use tokens and component props; add client islands only for browser APIs or state. Match exact reference viewport before tuning other widths.
3. Separate view models/presentational components from server fetch/adapters; use runtime validation for untrusted data as existing conventions require. Preserve API/auth/error semantics; no backend changes without request.
4. Integrate into existing layout/route or approved isolated story/fixture. Avoid duplicate review-only and production component trees; both should render same canonical component when compatible.
5. Run scoped typecheck/lint/unit/browser checks; invoke visual QA and fix root causes. Persist changed files, tests, unresolved items and git baseline; release ownership only on handoff.

## Tools
Filesystem/git, TypeScript/Next.js, Tailwind, existing UI library, package scripts, Playwright.

## Guardrails and failure modes
- No generated screenshot as UI, page-wide absolute layouts, duplicated shells or blanket !important.
- No disabling strict mode, lint, tests, accessibility or security to pass.
- Do not modify unrelated files or overwrite human changes.

## Done criteria
- [ ] Scope builds and imports existing components
- [ ] Fixture and production share canonical UI
- [ ] Task evidence and handoff complete

## Example
Implement queue in existing route with TicketQueueView, typed rows and a client FilterBar; production and review use the same view.
