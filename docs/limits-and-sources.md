# Limits, options and references

- Dev Mode MCP context is derived and may omit raw constraints, mixed text, interactions, modes or exports. Metadata is not a complete raw file API. Remote capabilities and seat/rate limits vary. Supplement only with authorized REST or read-only raw inspection; request file access/export when necessary. Entire-file inventory is conditional on exhaustive accessible traversal; no invented counts.
- Figma alone cannot specify business rules, access control, API contract, data validation or destructive workflow. Human/product owner and backend developer must supply these. Prototype links are not authoritative route or permission contracts.
- Desktop-only frames cannot determine mobile intent uniquely. Human approval needed for major content/action/navigation changes. Missing states may be inferred from existing design system for reversible visual choices, not behavior.
- Browser and Figma renderers differ (font metrics, AA, effects). 100% identical pixels cannot be guaranteed across platforms. Missing licensed fonts, shaders, vector effects and complex motion may require manual work.
- Accessibility scanners cannot establish WCAG compliance, and local lab tests cannot establish field CWV. Human accessibility and product review remain necessary.
- Skill instructions alone do not implement a scheduler, automatic MCP capture, CI system or dependency graph scanner. Agent client capabilities vary; serial orchestration fallback. No actual target repo or Figma file was supplied; pack is untested end-to-end, examples illustrative. Run pilot and refine thresholds.

## Setup options
- Remote MCP preferred for repeatable URLs and remote-only tools; desktop for current selection and local exports. Use official docs for authentication/client support. Read-only access sufficient for normal conversion; do not write Figma unless approved.
- Tailwind v4 CSS-first for new modern-browser apps; keep v3 if existing or older browser support needed. CSS source recommended for web-only, DTCG JSON generation for cross-platform.
- Existing component system first; if greenfield and no primitives, discuss accessible headless primitives vs custom before installing. CSS motion first; existing Motion library for complex cases. Use Code Connect if already configured; local component registry always maintained, write mappings only with approval.
- Playwright + pixelmatch for cross-renderer comparison, native Playwright snapshots for browser regression; optional hosted visual QA for team review subject to privacy approval.

## Official references (verified during authoring)
- Figma MCP overview: https://developers.figma.com/docs/figma-mcp-server/
- Figma tools and schemas overview: https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/
- Figma remote setup: https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/
- Figma desktop setup: https://developers.figma.com/docs/figma-mcp-server/local-server-installation/
- Figma access/rate limits: https://developers.figma.com/docs/figma-mcp-server/plans-access-and-permissions/
- REST node/file endpoints: https://developers.figma.com/docs/rest-api/file-endpoints/
- REST node properties: https://developers.figma.com/docs/rest-api/file-node-types/
- REST variables: https://developers.figma.com/docs/rest-api/variables-endpoints/
- Next.js RSC: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js App Router: https://nextjs.org/docs/app
- Tailwind theme: https://tailwindcss.com/docs/theme
- Playwright visual comparisons: https://playwright.dev/docs/test-snapshots
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Core Web Vitals: https://web.dev/articles/vitals
- OpenAI skill packaging: https://developers.openai.com/plugins/build/skills
