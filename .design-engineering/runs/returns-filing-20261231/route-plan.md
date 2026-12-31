# Route & Chunk Plan — Returns Filing (`10359:304205`)

## Route Architecture
1. **`/returns`** (`src/app/(portal)/returns/page.tsx`) — My Tax Returns List (`10350:282898`), full sidebar shell, search & year filter, paginated returns table, `FILE RETURNS` CTA linking to `/returns/file`.
2. **`/returns/file`** (`src/app/(portal)/returns/file/page.tsx`) — Multi-step Returns Filing Wizard (18 unique screens/states from `10350:283617` to `10363:306246`, excluding exact duplicate `10356:288887`). Compact top bar, 5-step `FILING QUEUE` rail, central step workspace, right `RETURNS REVIEW` summary panel, and 4 modal/overlay states.

## Bounded Implementation Chunks (after H2 Approval)
- **Chunk A4 (Foundations + Pilot — H3 Gate):** Design tokens (`tokens.css`), `IBM Plex Sans` font setup, downloaded local icons/assets, shared primitives (`Button`, `InputField`, `DropdownField`, `NoticeBanner`, `ModalDialog`, `LoadingOverlay`), AppShell/TopBar, ReturnsHeader, WizardStepNav, TaxBreakdownPanel, and **Pilot Screen** = Step 1 Income (`10350:283617`, `10356:287054`, `10356:287813` Add Income modal) — includes complex interactive chip/row/modal state + responsive breakpoints.
- **Chunk A5-1:** `/returns` List Workspace (`10350:282898`) — FilterBar, ReturnsTable, pagination, empty/loading/error states.
- **Chunk A5-2:** Step 1 remaining tabs — Deductions (`10356:289387`), Adjustments (`10356:290005`), Withheld Taxes (`10356:290298`), Others (`10356:290550`), and multiple-entry Income state (`10356:288337`).
- **Chunk A5-3:** Step 2 Accommodation Disclosure (`10359:296821`, `10359:303307`) + Processing/Save/Submit Overlays (`10359:301947`, `10359:302503`, `10359:302956`).
- **Chunk A5-4:** Step 3 Support Staff (`10363:304534`, `10363:305141`), Step 4 Assets (`10363:305470`), Step 5 Reliefs + PDF Upload (`10363:306246`).
- **Chunk A6 (Release QA — H4 Gate):** Production build, cross-route visual regression, Playwright E2E, axe-core + manual WCAG 2.2 AA audit, typecheck/lint/unit coverage, and manifest reconciliation.
