# Conventions

Follow existing repository before applying these greenfield defaults. Select current stable Next.js and compatible React/TypeScript/Tailwind from official registry for a new repo, pin lockfile; no implicit upgrades. Tailwind v4 CSS-first recommended for modern browser support; preserve v3 config in existing apps until approved migration. Use existing UI library (e.g. Radix/shadcn or custom); no new dependency without a gap and approval.

```text
src/
  app/
    layout.tsx
    globals.css
    (app)/layout.tsx
    (app)/tickets/page.tsx
    (app)/tickets/[ticketId]/page.tsx
    (app)/tickets/loading.tsx
    (app)/tickets/error.tsx
  components/ui/              # canonical primitives
  components/layout/          # shared shell/navigation
  features/tickets/
    components/               # feature-local organisms/views
    types.ts                  # view models
    server/                   # existing server fetch/adapter boundaries
    fixtures/                 # deterministic synthetic fixtures
  styles/tokens.css           # canonical authored theme
  assets/icons/               # icon components, if not already in UI library
public/assets/                 # optimized images
 tests/unit/; tests/e2e/; tests/visual/
.design-engineering/runs/<id>/  # state + evidence (ignore sensitive/heavy files)
.agents/skills/deas-*/SKILL.md
```

Atomic taxonomy is planning metadata, not five forced directory levels. Promote feature-local components only when actual shared use and semantic compatibility justify it. Keep route files thin. PascalCase for components/types, kebab-case for filenames, camelCase for props, lowercase kebab-case routes. Figma `Button/Primary/Size=MD/State=Hover` → `Button` in `button.tsx`, `variant="primary" size="md"`, hover CSS not a separate component. `Tickets / Queue / Desktop` → `TicketQueueView` in `ticket-queue-view.tsx` and `/tickets`; `Frame 145` → semantic inferred name, log original node ID. Avoid `Frame123`, `Button2`, `NewButton` and duplicate exports. Naming collision: check registry and use feature qualifier only when semantically distinct.

## Tokens
Recommendation: CSS is the sole authored runtime source; Figma mapping JSON is provenance, not second editable theme. See `templates/tokens.css` for Tailwind v4 example; import it after Tailwind in globals.css. For multi-platform systems use versioned DTCG-style JSON as sole authored source and generate CSS; do not edit generated CSS. Keep existing v3 config if applicable; map CSS variables through existing configuration. Semantic aliases separate brand palette from UI role, allow theme overrides, and must retain accessible contrast. Use same-unit breakpoints. Avoid unapproved approximate values in B. Use explicit scoped exception for unique values (source, reason, owner, scope, expiry/review). Examples: `p-4`, `bg-surface`, `text-text`, `rounded-control`. Dynamic dimensions may use CSS variables rather than arbitrary hardcoding.

## Components and data
See `templates/ticket-summary.tsx`. Server components default, but interactive buttons, dialogs and form state can be client leaves. No unnecessary use client on shared layout. Pass serializable data into client boundaries; do not pass arbitrary server callbacks. Use existing API client and runtime validation at external boundaries. Avoid mock endpoints in production. Use fixture routes only in approved local/test environment. Error boundaries and loading states belong at correct segment/data scope. Use next/link for links, native button for actions, accessible label and focus, no nested interactive elements. Use existing class merge utility if present; don't invent one just for generation.
