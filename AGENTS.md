# Figma design engineering instructions

For any Figma-to-code request load `.agents/skills/deas-orchestrate/SKILL.md` and `docs/shared-contract.md`. Mandatory official Figma Dev Mode MCP context and screenshot before UI implementation. Bulk mode inventory then foundations then chunks; 1:1 mode exact node evidence then scoped implementation. Use existing components/tokens and server-first Next.js. Preserve data/auth contracts. Record decisions and manifest evidence. No shared changes or design deviations without appropriate approval. No screenshot-only conversion, fake APIs, duplicate production/review component trees or unverified parity claims. Run `docs/qa-rubric.md` gates; report blockers and untested scope.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
