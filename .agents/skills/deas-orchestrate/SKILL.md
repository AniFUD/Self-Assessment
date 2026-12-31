---
name: deas-orchestrate
description: "Coordinate scoped, resumable Figma-to-Next.js conversions Use when a user provides a Figma file, page, frame, component, or design update for implementation. Do not use when the user only wants a design critique."
---

# deas-orchestrate

Coordinate scoped, resumable Figma-to-Next.js conversions

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** None.

## Trigger
Use when a user provides a Figma file, page, frame, component, or design update for implementation. Do not use when the user only wants a design critique.

## Inputs
Figma URL or desktop selection; target repository; functional requirements; optional approved review URL, mode and viewport.

## Outputs
`.design-engineering/runs/<run>/manifest.json`, `decisions.jsonl`, `checkpoints.json`, `tasks.json`, final report Markdown.

## Procedure
1. Choose A for multiple screens or full-file work, B for exact single-node work; use B inside A for individual screens. If a change request, invoke deas-diff first after repository audit.
2. Run deas-repo-audit; establish design and code baselines. Read MCP tool list and authenticate; record missing capabilities, never store credentials.
3. Load docs/playbooks.md for order and gates; create a manifest from templates/manifest.json and validate it. Capture source revision or content hashes and target git SHA. Preserve unrelated changes.
4. Assign owners and dependencies; reserve shared token/component paths. Budget by dependency size and MCP call limits, not frame count alone. Dispatch only ready tasks; serial execution is fallback.
5. At every handoff persist evidence, status, decisions, file list, next action and blockers. Ask once for genuinely blocking decisions, continue independent work. Require recorded approval for protected changes.
6. Run integration QA on the production build; reconcile manifest with actual results. Mark verified only if required gates pass; report blocked or excluded scope explicitly.

## Tools
Figma MCP tool discovery; git; filesystem; JSON validator; package manager; browser/Playwright; agent subagents or sequential tasks.

## Guardrails and failure modes
- Never claim a live MCP read or test without tool evidence.
- Do not reset dirty work, commit, push, deploy or edit Figma without permission.
- Stop affected tasks on missing source, uncertain high-impact behavior or required approval.

## Done criteria
- [ ] Scope and source identity persisted
- [ ] All planned tasks resolved or explicitly blocked
- [ ] Final report links test evidence and distinguishes verified from provisional

## Example
A 120-frame app becomes an inventory, a shared-system tranche and independent route chunks; B converts one selected card without global changes.
