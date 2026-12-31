---
name: deas-repo-audit
description: "Discover existing architecture, reusable components and baseline failures Use when starting a conversion in a new or unfamiliar repository. Do not use when a current audited snapshot matches the relevant git state."
---

# deas-repo-audit

Discover existing architecture, reusable components and baseline failures

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-orchestrate.

## Trigger
Use when starting a conversion in a new or unfamiliar repository. Do not use when a current audited snapshot matches the relevant git state.

## Inputs
Repository root, package.json, lockfile, tsconfig, app tree, existing AGENTS.md, target branch, optional FRD.

## Outputs
`repo-profile.json`, `component-index.json`, `baseline-checks.json` in run directory.

## Procedure
1. Read repository instructions, git status and current SHA; identify monorepo/package and package manager; record dirty paths without modifying them.
2. Inspect Next.js/Tailwind versions, TypeScript strictness, app layouts, data/auth adapters, CSS imports, theme, fonts, test setup, build scripts and existing UI library.
3. Index exported UI components by path, API, variants, semantics, dependencies and usage counts; record Code Connect mappings when available; locate story or fixture routes.
4. Run existing typecheck/lint/test/build commands when safe; record output, exit codes and pre-existing failures; avoid install or upgrades without authority.
5. If review build exists (e.g. localhost:4189), identify its source, routes, fixture data and viewport; capture baseline in production and review separately.

## Tools
Filesystem, rg, TypeScript AST/compiler where available, git, package-manager scripts, Playwright.

## Guardrails and failure modes
- Do not initialize a new app inside an existing app.
- Use lockfile versions; greenfield selects and pins current stable after checking registry, never auto-upgrade existing apps.
- Do not bypass auth or use production customer data for fixtures.

## Done criteria
- [ ] Existing architecture and tokens identified
- [ ] Reuse index contains actual exports
- [ ] Baseline errors separated from new regressions

## Example
Find existing Button and Dialog in src/components/ui; reuse instead of adding FigmaButton.
